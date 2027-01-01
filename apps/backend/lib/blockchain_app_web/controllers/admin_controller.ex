defmodule BlockchainAppWeb.AdminController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.AdminUser
  alias BlockchainApp.Admin.Database
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Admin.Platform
  alias BlockchainApp.Auth.WalletSession

  # GET /admin/me - permissions mask and catalog for the calling wallet
  def me(conn, _params) do
    wallet = WalletSession.wallet_address(conn)

    Admin.bootstrap_admin(wallet)

    mask = Admin.permissions_for(wallet)

    json(conn, %{
      status: "ok",
      wallet_address: wallet,
      permissions: mask,
      admin: Permissions.admin?(mask),
      definitions: Permissions.definitions()
    })
  end

  # GET /admin/users
  def index(conn, _params) do
    json(conn, %{status: "ok", users: Enum.map(Admin.list_users(), &serialize_user/1)})
  end

  # POST /admin/users
  def create(conn, params) do
    attrs = %{
      wallet_address: params["wallet_address"],
      display_name: params["display_name"],
      permissions: params["permissions"] || 0,
      is_active: Map.get(params, "is_active", true)
    }

    case Admin.create_user(attrs) do
      {:ok, user} ->
        conn
        |> put_status(201)
        |> json(%{status: "ok", user: serialize_user(user)})

      {:error, changeset} ->
        conn
        |> put_status(422)
        |> json(%{
          status: "error",
          error: "validation_error",
          errors: translate_errors(changeset)
        })
    end
  end

  # PATCH /admin/users/:id
  def update(conn, %{"id" => id} = params) do
    with {:ok, user} <- find_user(id),
         {:ok, user} <-
           Admin.update_user(user, Map.take(params, ["display_name", "permissions", "is_active"])) do
      json(conn, %{status: "ok", user: serialize_user(user)})
    else
      {:error, :not_found} ->
        conn |> put_status(404) |> json(%{status: "error", error: "user_not_found"})

      {:error, changeset} ->
        conn
        |> put_status(422)
        |> json(%{
          status: "error",
          error: "validation_error",
          errors: translate_errors(changeset)
        })
    end
  end

  # DELETE /admin/users/:id
  def delete(conn, %{"id" => id}) do
    with {:ok, %AdminUser{} = user} <- find_user(id) do
      case Admin.delete_user(user) do
        {:ok, _} ->
          json(conn, %{status: "ok", message: "user_deleted", id: user.id})

        {:error, changeset} ->
          conn
          |> put_status(422)
          |> json(%{
            status: "error",
            error: "deletion_failed",
            errors: translate_errors(changeset)
          })
      end
    else
      {:error, :not_found} ->
        conn |> put_status(404) |> json(%{status: "error", error: "user_not_found"})
    end
  end

  # GET /admin/settings/database
  def show_database(conn, _params) do
    json(conn, %{status: "ok", database: Database.current_settings()})
  end

  # PUT /admin/settings/database
  def update_database(conn, params) do
    attrs = Map.get(params, "database", params)

    case Database.update_database_settings(attrs) do
      {:ok, settings} ->
        json(conn, %{status: "ok", database: settings})

      {:error, reason} ->
        conn
        |> put_status(422)
        |> json(%{
          status: "error",
          error: "database_update_failed",
          reason: format_reason(reason)
        })
    end
  end

  # POST /admin/settings/database/test
  def test_database(conn, params) do
    attrs = Map.get(params, "database", params)

    case Database.test_settings(attrs) do
      {:ok, :connected} ->
        json(conn, %{status: "ok", connected: true})

      {:error, reason} ->
        conn
        |> put_status(422)
        |> json(%{
          status: "error",
          error: "database_test_failed",
          reason: format_reason(reason)
        })
    end
  end

  # GET /admin/settings/platform
  def show_platform(conn, _params) do
    json(conn, %{status: "ok", platform: Platform.current_settings()})
  end

  # PUT /admin/settings/platform
  def update_platform(conn, params) do
    attrs = Map.get(params, "platform", params)

    case Platform.update_settings(attrs) do
      {:ok, settings} ->
        json(conn, %{status: "ok", platform: settings})

      {:error, reason} ->
        conn
        |> put_status(422)
        |> json(%{
          status: "error",
          error: "platform_update_failed",
          reason: format_reason(reason)
        })
    end
  end

  # ------------------------------------------------------------------

  defp find_user(id) do
    case Integer.parse(to_string(id)) do
      {int, ""} ->
        case Admin.get_user(int) do
          %AdminUser{} = user -> {:ok, user}
          nil -> {:error, :not_found}
        end

      _ ->
        {:error, :not_found}
    end
  end

  defp serialize_user(%AdminUser{} = user) do
    %{
      id: user.id,
      wallet_address: user.wallet_address,
      display_name: user.display_name,
      permissions: user.permissions || 0,
      is_active: user.is_active,
      inserted_at: user.inserted_at,
      updated_at: user.updated_at
    }
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end

  defp format_reason({:missing_fields, fields}), do: "missing_fields: #{Enum.join(fields, ", ")}"
  defp format_reason({:connection_failed, msg}), do: "connection_failed: #{msg}"
  defp format_reason({:persist_failed, reason}), do: "persist_failed: #{inspect(reason)}"

  defp format_reason({:repo_restart_failed, reason}),
    do: "repo_restart_failed: #{inspect(reason)}"

  defp format_reason({:migration_failed, msg}), do: "migration_failed: #{msg}"
  defp format_reason(:invalid_number), do: "invalid_number"
  defp format_reason(other), do: inspect(other)
end
