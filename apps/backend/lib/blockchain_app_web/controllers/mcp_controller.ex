defmodule BlockchainAppWeb.McpController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Admin
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.Mcp
  alias BlockchainApp.McpTokens

  @protocol_version Mcp.protocol_version()

  # POST /admin/mcp - JSON-RPC endpoint for MCP tools (all environments).
  # POST /admin/mcp/testnet|mainnet - same endpoint scoped to one environment.
  #
  # Callers authenticate either with a dedicated MCP bearer token
  # (`rdmcp_…`, see BlockchainApp.McpTokens) or with a regular wallet session
  # token; both resolve to a wallet whose permission mask gates the tools.
  def invoke(conn, _params), do: handle_call(conn, nil)

  def invoke_testnet(conn, _params), do: handle_call(conn, true)

  def invoke_mainnet(conn, _params), do: handle_call(conn, false)

  defp handle_call(conn, testnet) do
    wallet = caller_wallet(conn)
    mask = Admin.permissions_for(wallet)

    cond do
      is_nil(wallet) or wallet == "" ->
        forbidden(conn, 401, "wallet_required")

      not Mcp.authorized?(mask) ->
        forbidden(conn, 403, "forbidden")

      true ->
        handle_payload(conn, conn.body_params, %{
          wallet: wallet,
          mask: mask,
          testnet: testnet
        })
    end
  end

  defp caller_wallet(conn) do
    case Plug.Conn.get_req_header(conn, "authorization") do
      ["Bearer " <> token | _] ->
        case McpTokens.verify_token(token) do
          {:ok, wallet} -> wallet
          :error -> WalletSession.wallet_address(conn)
        end

      _ ->
        WalletSession.wallet_address(conn)
    end
  end

  defp handle_payload(conn, %{"jsonrpc" => "2.0", "method" => method} = message, ctx) do
    if Map.has_key?(message, "id") do
      case dispatch(method, Map.get(message, "params"), ctx) do
        {:ok, result} ->
          json(conn, %{jsonrpc: "2.0", id: message["id"], result: result})

        {:error, code, error_message} ->
          json(conn, %{
            jsonrpc: "2.0",
            id: message["id"],
            error: %{code: code, message: error_message}
          })
      end
    else
      send_resp(conn, 202, "")
    end
  end

  defp handle_payload(conn, messages, ctx) when is_list(messages) do
    responses =
      messages
      |> Enum.map(&message_response(&1, ctx))
      |> Enum.reject(&(&1 == :notification))

    case responses do
      [] -> send_resp(conn, 202, "")
      _ -> json(conn, responses)
    end
  end

  defp handle_payload(conn, _body, _ctx) do
    json(conn, %{jsonrpc: "2.0", id: nil, error: %{code: -32600, message: "Invalid Request"}})
  end

  defp message_response(%{"jsonrpc" => "2.0", "method" => method} = message, ctx) do
    if Map.has_key?(message, "id") do
      case dispatch(method, Map.get(message, "params"), ctx) do
        {:ok, result} ->
          %{jsonrpc: "2.0", id: message["id"], result: result}

        {:error, code, error_message} ->
          %{
            jsonrpc: "2.0",
            id: message["id"],
            error: %{code: code, message: error_message}
          }
      end
    else
      :notification
    end
  end

  defp message_response(_message, _ctx) do
    %{jsonrpc: "2.0", id: nil, error: %{code: -32600, message: "Invalid Request"}}
  end

  defp dispatch("initialize", _params, ctx) do
    {:ok,
     %{
       protocolVersion: @protocol_version,
       capabilities: %{tools: %{listChanged: false}},
       serverInfo: Mcp.server_info(),
       environment: environment_name(ctx)
     }}
  end

  defp dispatch("ping", _params, _ctx), do: {:ok, %{}}

  defp dispatch("tools/list", _params, ctx) do
    {:ok, %{tools: Mcp.tools(ctx)}}
  end

  defp dispatch("tools/call", params, ctx) do
    params = if is_map(params), do: params, else: %{}
    name = params["name"]
    arguments = Map.get(params, "arguments", %{})

    cond do
      not is_binary(name) or name == "" ->
        {:error, -32602, "Invalid params: missing tool name"}

      true ->
        case Mcp.call_tool(name, arguments, ctx) do
          {:ok, result} -> {:ok, result}
          {:error, :unknown_tool} -> {:error, -32602, "Unknown tool: #{name}"}
          {:error, :forbidden} -> {:error, -32001, "Insufficient permissions for tool: #{name}"}
        end
    end
  end

  defp dispatch("resources/list", _params, _ctx), do: {:ok, %{resources: []}}
  defp dispatch("resources/templates/list", _params, _ctx), do: {:ok, %{resources: []}}
  defp dispatch("prompts/list", _params, _ctx), do: {:ok, %{prompts: []}}

  defp dispatch(_method, _params, _ctx), do: {:error, -32601, "Method not found"}

  defp environment_name(%{testnet: true}), do: "testnet"
  defp environment_name(%{testnet: false}), do: "mainnet"
  defp environment_name(_), do: "all"

  defp forbidden(conn, status, error) do
    body = Jason.encode!(%{status: "error", error: error})

    conn
    |> put_resp_content_type("application/json")
    |> send_resp(status, body)
    |> halt()
  end
end
