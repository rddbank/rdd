defmodule BlockchainAppWeb.McpTokensController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.McpTokens
  alias BlockchainApp.Ton.Address, as: TonAddress

  # GET /admin/mcp-tokens - list MCP tokens (hashes are never exposed).
  def index(conn, _params) do
    json(conn, %{status: "ok", tokens: Enum.map(McpTokens.list_tokens(), &serialize/1)})
  end

  # POST /admin/mcp-tokens - mint a token. Defaults to the caller's wallet;
  # minting for a different wallet requires the admin bit.
  def create(conn, params) do
    caller = WalletSession.wallet_address(conn)

    cond do
      is_nil(caller) or caller == "" ->
        forbidden(conn, 401, "wallet_required")

      true ->
        target = params["wallet_address"] || caller

        if target != caller and
             not (TonAddress.equal?(caller, target) or
                    Permissions.admin?(Admin.permissions_for(caller))) do
          forbidden(conn, 403, "wallet_not_authorized")
        else
          case McpTokens.generate_token(target, params["label"]) do
            {:ok, %{token: token, secret: secret}} ->
              conn
              |> put_status(201)
              |> json(%{status: "ok", token: serialize(token), secret: secret})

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
    end
  end

  # DELETE /admin/mcp-tokens/:id - revoke a token.
  def delete(conn, %{"id" => id}) do
    case McpTokens.revoke_token(id) do
      {:ok, token} ->
        json(conn, %{status: "ok", token: serialize(token)})

      {:error, :not_found} ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "token_not_found"})
    end
  end

  defp serialize(token) do
    %{
      id: token.id,
      wallet_address: token.wallet_address,
      label: token.label,
      is_active: token.is_active,
      inserted_at: token.inserted_at,
      updated_at: token.updated_at
    }
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end

  defp forbidden(conn, status, error) do
    body = Jason.encode!(%{status: "error", error: error})

    conn
    |> put_resp_content_type("application/json")
    |> send_resp(status, body)
    |> halt()
  end
end
