defmodule BlockchainApp.Admin.Database do
  @moduledoc """
  Runtime-editable Postgres connection settings for `BlockchainApp.Repo`.

  Effective config always comes from the application env (which already has
  the file override applied at boot). Saving writes `priv/db_settings.json`,
  updates the app env, restarts the Repo child and runs pending migrations.
  """

  require Logger

  @repo BlockchainApp.Repo
  @supervisor BlockchainApp.Supervisor
  @settings_keys [:hostname, :port, :database, :username, :password, :pool_size]
  @required [:hostname, :database, :username]

  @doc "Current effective repo settings plus whether an override file is used."
  def current_settings do
    env = Application.get_env(:blockchain_app, @repo, []) |> Map.new()

    %{}
    |> Map.merge(Map.take(env, @settings_keys))
    |> Map.put(:source, if(override_file_exists?(), do: "override", else: "default"))
  end

  @doc """
  Validate, test and apply new database settings.

  Accepts a map/keyword with :hostname, :port, :database, :username,
  :password, :pool_size. Returns `{:ok, settings}` or `{:error, reason}`.
  """
  def update_database_settings(attrs) when is_map(attrs) or is_list(attrs) do
    attrs = normalize_keys(attrs)

    with {:ok, opts} <- build_opts(attrs),
         :ok <- test_connection(opts),
         :ok <- persist(opts),
         :ok <- apply_runtime(opts),
         :ok <- run_migrations() do
      {:ok, current_settings()}
    end
  end

  @doc """
  Validate and test new database settings without applying them.

  Accepts the same attrs as `update_database_settings/1`. Returns
  `{:ok, :connected}` or `{:error, reason}`.
  """
  def test_settings(attrs) when is_map(attrs) or is_list(attrs) do
    attrs = normalize_keys(attrs)

    with {:ok, opts} <- build_opts(attrs),
         :ok <- test_connection(opts) do
      {:ok, :connected}
    end
  end

  defp normalize_keys(attrs) do
    attrs
    |> Map.new()
    |> Map.new(fn
      {key, value} when is_binary(key) ->
        {safe_atom(key), value}

      pair ->
        pair
    end)
  end

  defp safe_atom(key) do
    String.to_existing_atom(key)
  rescue
    ArgumentError -> key
  end

  # -- validation -------------------------------------------------------

  defp build_opts(attrs) do
    missing = Enum.filter(@required, fn key -> blank?(attrs[key]) end)

    if missing != [] do
      {:error, {:missing_fields, missing}}
    else
      with {:ok, port} <- parse_int(attrs[:port] || 5432, 1, 65_535),
           {:ok, pool_size} <- parse_int(attrs[:pool_size] || 10, 1, 1_000) do
        {:ok,
         [
           hostname: to_string(attrs[:hostname]),
           port: port,
           database: to_string(attrs[:database]),
           username: to_string(attrs[:username]),
           password: resolve_password(attrs),
           pool_size: pool_size
         ]}
      end
    end
  end

  defp parse_int(value, min, max) when is_integer(value) do
    if value in min..max, do: {:ok, value}, else: {:error, :invalid_number}
  end

  defp parse_int(value, min, max) when is_binary(value) do
    case Integer.parse(String.trim(value)) do
      {int, ""} -> parse_int(int, min, max)
      _ -> {:error, :invalid_number}
    end
  end

  defp parse_int(_, _, _), do: {:error, :invalid_number}

  # A blank/missing password keeps the currently configured credential — the
  # admin UI submits "" when the field is left empty, which must not silently
  # drop the password and produce a passwordless connection.
  defp resolve_password(attrs) do
    if blank?(attrs[:password]) do
      current_password()
    else
      to_string(attrs[:password])
    end
  end

  defp current_password do
    env = Application.get_env(:blockchain_app, @repo, []) |> Map.new()

    case env[:password] do
      password when is_binary(password) and password != "" ->
        password

      _ ->
        password_from_url(env[:url])
    end
  end

  defp password_from_url(nil), do: nil

  defp password_from_url(url) when is_binary(url) do
    case URI.parse(url) do
      %URI{userinfo: nil} ->
        nil

      %URI{userinfo: userinfo} ->
        case String.split(userinfo, ":", parts: 2) do
          [_username, password] -> URI.decode(password)
          _ -> nil
        end
    end
  end

  defp password_from_url(_), do: nil

  defp blank?(nil), do: true
  defp blank?(value) when is_binary(value), do: String.trim(value) == ""
  defp blank?(_), do: false

  # -- connection test --------------------------------------------------

  defp test_connection(opts) do
    pg_opts = [
      hostname: opts[:hostname],
      port: opts[:port],
      username: opts[:username],
      password: opts[:password],
      database: opts[:database],
      connect_timeout: 5_000
    ]

    case Postgrex.start_link(pg_opts) do
      {:ok, pid} ->
        try do
          case Postgrex.query(pid, "SELECT 1", [], timeout: 5_000) do
            {:ok, _} -> :ok
            {:error, err} -> {:error, {:connection_failed, Exception.message(err)}}
          end
        rescue
          err -> {:error, {:connection_failed, Exception.message(err)}}
        after
          stop_silently(pid)
        end

      {:error, err} ->
        {:error, {:connection_failed, inspect(err)}}
    end
  end

  defp stop_silently(pid) do
    Process.unlink(pid)

    try do
      GenServer.stop(pid, :normal, 1_000)
    catch
      _, _ -> Process.exit(pid, :kill)
    end
  end

  # -- persistence ------------------------------------------------------

  defp persist(opts) do
    payload =
      Map.new(opts, fn {k, v} -> {Atom.to_string(k), v} end)

    path = override_path()

    case File.write(path, Jason.encode!(payload, pretty: true) <> "\n") do
      :ok -> :ok
      {:error, reason} -> {:error, {:persist_failed, reason}}
    end
  end

  defp override_path do
    Path.join(:code.priv_dir(:blockchain_app), "db_settings.json")
  end

  defp override_file_exists?, do: File.exists?(override_path())

  # -- runtime apply ----------------------------------------------------

  defp apply_runtime(opts) do
    Application.put_env(:blockchain_app, @repo, opts)

    case Supervisor.terminate_child(@supervisor, @repo) do
      :ok ->
        case Supervisor.restart_child(@supervisor, @repo) do
          {:ok, _pid} ->
            Logger.info("Repo reconnected with updated database settings")
            :ok

          {:error, reason} ->
            Logger.error("Failed to restart Repo: #{inspect(reason)}")
            {:error, {:repo_restart_failed, reason}}
        end

      {:error, reason} ->
        Logger.error("Failed to stop Repo for reconfiguration: #{inspect(reason)}")
        {:error, {:repo_restart_failed, reason}}
    end
  end

  defp run_migrations do
    migrations_path = Application.app_dir(:blockchain_app, "priv/repo/migrations")

    Ecto.Migrator.run(@repo, migrations_path, :up, all: true)
    :ok
  rescue
    err ->
      Logger.error("Migrations after DB switch crashed: #{Exception.message(err)}")
      {:error, {:migration_failed, Exception.message(err)}}
  end
end
