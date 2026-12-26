defmodule BlockchainApp.Admin.Platform do
  @moduledoc """
  Runtime-editable platform settings: public site domain, payer-facing pay
  app URL and the TON proof domain.

  Effective config comes from the application env (`:domain`, `:pay_url`,
  `:ton_proof_domain`), which `config/runtime.exs` seeds from env vars and
  then overlays `priv/platform_settings.json` on boot. Saving from the admin
  dashboard writes that file and updates the app env immediately, so payment
  links, widget URLs and ton_proof domain validation pick it up without a
  restart.
  """

  require Logger

  @settings_path "platform_settings.json"

  @doc "Current effective platform settings plus whether an override file is used."
  def current_settings do
    %{
      domain_url: domain_url(),
      pay_url: pay_url(),
      ton_proof_domain: ton_proof_domain(),
      source: if(override_file_exists?(), do: "override", else: "default")
    }
  end

  @doc """
  Validate and apply new platform settings.

  Accepts a map/keyword with :domain_url, :pay_url, :ton_proof_domain.
  Empty strings clear optional values. Returns `{:ok, settings}` or
  `{:error, reason}`.
  """
  def update_settings(attrs) when is_map(attrs) or is_list(attrs) do
    attrs = normalize_keys(attrs)

    with {:ok, opts} <- build_opts(attrs),
         :ok <- persist(opts),
         :ok <- apply_runtime(opts) do
      {:ok, current_settings()}
    end
  end

  defp normalize_keys(attrs) do
    attrs
    |> Map.new()
    |> Map.new(fn
      {key, value} when is_binary(key) -> {safe_atom(key), value}
      pair -> pair
    end)
  end

  defp safe_atom(key) do
    String.to_existing_atom(key)
  rescue
    ArgumentError -> key
  end

  defp build_opts(attrs) do
    with {:ok, domain_url} <- url_opt(attrs, :domain_url, required: true),
         {:ok, pay_url} <- url_opt(attrs, :pay_url, required: false),
         {:ok, ton_proof_domain} <- domain_opt(attrs) do
      {:ok, %{domain_url: domain_url, pay_url: pay_url, ton_proof_domain: ton_proof_domain}}
    end
  end

  defp url_opt(attrs, key, required: required) do
    case Map.get(attrs, key) do
      nil ->
        if required, do: {:error, {:missing, key}}, else: {:ok, nil}

      value when is_binary(value) ->
        trimmed = String.trim(value)

        cond do
          trimmed == "" ->
            if required, do: {:error, {:missing, key}}, else: {:ok, nil}

          valid_absolute_url?(trimmed) ->
            {:ok, String.trim_trailing(trimmed, "/")}

          true ->
            {:error, {:invalid_url, key}}
        end

      _ ->
        {:error, {:invalid_url, key}}
    end
  end

  defp domain_opt(attrs) do
    case Map.get(attrs, :ton_proof_domain) do
      nil ->
        {:ok, nil}

      value when is_binary(value) ->
        trimmed = String.trim(value)

        cond do
          trimmed == "" -> {:ok, nil}
          valid_hostname?(trimmed) -> {:ok, trimmed}
          true -> {:error, {:invalid_domain, :ton_proof_domain}}
        end

      _ ->
        {:error, {:invalid_domain, :ton_proof_domain}}
    end
  end

  defp valid_absolute_url?(value) do
    case URI.new(value) do
      {:ok, %URI{scheme: scheme, host: host}}
      when scheme in ["http", "https"] and is_binary(host) and host != "" ->
        true

      _ ->
        false
    end
  end

  defp valid_hostname?(value) do
    Regex.match?(
      ~r/^[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]*[a-zA-Z0-9])?)*$/,
      value
    )
  end

  defp persist(opts) do
    payload = %{
      "domain_url" => opts.domain_url,
      "pay_url" => opts.pay_url,
      "ton_proof_domain" => opts.ton_proof_domain
    }

    path = settings_path()
    File.mkdir_p!(Path.dirname(path))
    File.write!(path, Jason.encode!(payload, pretty: true))

    :ok
  rescue
    e ->
      Logger.error("Failed to persist platform settings: #{inspect(e)}")
      {:error, :persist_failed}
  end

  defp apply_runtime(opts) do
    if opts.domain_url do
      Application.put_env(:blockchain_app, :domain, url: opts.domain_url)
    end

    Application.put_env(:blockchain_app, :pay_url, opts.pay_url)

    if opts.ton_proof_domain do
      Application.put_env(:blockchain_app, :ton_proof_domain, opts.ton_proof_domain)
    end

    :ok
  end

  defp settings_path do
    Path.join(:code.priv_dir(:blockchain_app), @settings_path)
  end

  defp override_file_exists?, do: File.exists?(settings_path())

  defp domain_url do
    Application.get_env(:blockchain_app, :domain, [])
    |> Keyword.get(:url)
  end

  defp pay_url, do: Application.get_env(:blockchain_app, :pay_url)

  defp ton_proof_domain do
    Application.get_env(:blockchain_app, :ton_proof_domain, "localhost")
  end
end
