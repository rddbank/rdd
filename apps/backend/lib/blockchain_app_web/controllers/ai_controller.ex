defmodule BlockchainAppWeb.AIController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.AI.Chat
  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.AI
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.Mcp

  # GET /admin/ai/settings
  def show_settings(conn, _params) do
    json(conn, %{status: "ok", ai: AI.current_settings()})
  end

  # PUT /admin/ai/settings
  def update_settings(conn, params) do
    attrs = Map.get(params, "ai", params)

    case AI.update_settings(attrs) do
      {:ok, settings} ->
        json(conn, %{status: "ok", ai: settings})

      {:error, reason} ->
        conn
        |> put_status(422)
        |> json(%{status: "error", error: "ai_update_failed", reason: format_reason(reason)})
    end
  end

  # GET /admin/ai/models - live model list from the configured endpoint.
  def models(conn, _params) do
    case Chat.list_models() do
      {:ok, models} ->
        json(conn, %{status: "ok", models: models, current: AI.current_settings().model})

      {:error, :ai_not_configured} ->
        conn
        |> put_status(422)
        |> json(%{status: "error", error: "ai_not_configured"})

      {:error, reason} ->
        conn
        |> put_status(502)
        |> json(%{status: "error", error: "ai_models_failed", reason: inspect(reason)})
    end
  end

  # POST /admin/ai/test - probe the configured endpoint with a minimal call.
  def test(conn, _params) do
    case Chat.test_connection() do
      {:ok, result} ->
        json(conn, %{status: "ok", test: result})

      {:error, :ai_not_configured} ->
        conn
        |> put_status(422)
        |> json(%{status: "error", error: "ai_not_configured"})

      {:error, reason} ->
        conn
        |> put_status(502)
        |> json(%{status: "error", error: "ai_test_failed", reason: format_reason(reason)})
    end
  end

  # POST /admin/ai/chat - one assistant turn with MCP tool access.
  def chat(conn, params) do
    wallet = WalletSession.wallet_address(conn)
    mask = Admin.permissions_for(wallet)

    cond do
      is_nil(wallet) or wallet == "" ->
        forbidden(conn, 401, "wallet_required")

      not Mcp.authorized?(mask) ->
        forbidden(conn, 403, "forbidden")

      true ->
        messages = Map.get(params, "messages", [])

        if is_list(messages) and messages != [] do
          ctx = %{
            wallet: wallet,
            mask: mask,
            testnet: testnet_param(params)
          }

          case Chat.chat(messages, ctx) do
            {:ok, result} ->
              json(conn, %{status: "ok", reply: result.reply, tool_calls: result.tool_calls})

            {:error, :ai_not_configured} ->
              conn
              |> put_status(422)
              |> json(%{status: "error", error: "ai_not_configured"})

            {:error, reason} ->
              conn
              |> put_status(502)
              |> json(%{status: "error", error: "ai_chat_failed", reason: format_reason(reason)})
          end
        else
          conn
          |> put_status(400)
          |> json(%{status: "error", error: "messages_required"})
        end
    end
  end

  defp testnet_param(params) do
    case params["testnet"] do
      v when v in ["true", 1, true] -> true
      v when v in ["false", 0, false] -> false
      _ -> nil
    end
  end

  defp forbidden(conn, status, error) do
    conn
    |> put_resp_content_type("application/json")
    |> send_resp(status, Jason.encode!(%{status: "error", error: error}))
    |> halt()
  end

  defp format_reason({:invalid_url, key}), do: "invalid_url: #{key}"
  defp format_reason({:invalid_field, key}), do: "invalid_field: #{key}"
  defp format_reason({:http_error, status, message}), do: "provider HTTP #{status}: #{message}"
  defp format_reason(reason), do: inspect(reason)
end
