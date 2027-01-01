defmodule BlockchainApp.AI.Chat do
  @moduledoc """
  Admin AI assistant: an OpenAI-compatible chat-completions loop whose tool
  calls are executed in-process through `BlockchainApp.Mcp`, so the assistant
  can read and (permission permitting) mutate platform data exactly like an
  MCP client.
  """

  require Logger

  alias BlockchainApp.Admin.AI
  alias BlockchainApp.Mcp

  @max_tool_rounds 8
  @request_timeout 120_000

  @system_prompt """
  You are the admin assistant for the Red Diamond Pay dashboard. You can call \
  the provided tools to inspect and manage projects, transactions, services, \
  products, networks, currencies and admin users on this platform. \
  Rules: answer concisely; use tools when the question needs live platform \
  data; never invent ids — look them up first; amounts are in the project's \
  currency units; the environment scope (testnet/mainnet/all) limits which \
  records the tools can see. When a tool returns an error, report it plainly \
  instead of retrying blindly.
  """

  @doc """
  Run one chat turn. `messages` is a list of `%{role, content}` maps (user /
  assistant only; tool traffic is managed internally). Returns
  `{:ok, %{reply, tool_calls, model}}` or `{:error, reason}`.
  """
  def chat(messages, ctx) when is_list(messages) do
    with :ok <- ensure_configured(),
         {:ok, payload} <- completion(messages, ctx, system_prompt(), 0, []) do
      {:ok, payload}
    end
  end

  @doc """
  Probe the configured endpoint with a minimal completion (no tools) to
  verify connectivity. Returns `{:ok, %{model, latency_ms}}` or
  `{:error, reason}`.
  """
  def test_connection do
    with :ok <- ensure_configured() do
      settings = AI.current_settings()
      start = System.monotonic_time(:millisecond)

      body = %{
        model: settings.model,
        messages: [%{"role" => "user", "content" => "Reply with exactly: ok"}],
        max_tokens: 8
      }

      case request(:post, "/chat/completions", body) do
        {:ok, _resp} ->
          {:ok, %{model: settings.model, latency_ms: System.monotonic_time(:millisecond) - start}}

        {:error, reason} ->
          {:error, reason}
      end
    end
  end

  @doc "List model ids from the configured OpenAI-compatible `/models` endpoint."
  def list_models do
    # Listing models only needs the endpoint — a model may not be selected yet.
    with :ok <- ensure_endpoint(),
         {:ok, body} <- request(:get, "/models", nil) do
      case Jason.decode(body) do
        {:ok, %{"data" => data}} when is_list(data) ->
          {:ok,
           data
           |> Enum.map(& &1["id"])
           |> Enum.reject(&is_nil/1)
           |> Enum.uniq()
           |> Enum.sort()}

        _ ->
          {:error, :invalid_response}
      end
    end
  end

  defp ensure_configured do
    if AI.configured?(), do: :ok, else: {:error, :ai_not_configured}
  end

  defp ensure_endpoint do
    if AI.endpoint_configured?(), do: :ok, else: {:error, :ai_not_configured}
  end

  # One completion round; recurses while the model keeps requesting tools.
  defp completion(messages, ctx, system, round, acc_tool_calls) do
    if round >= @max_tool_rounds do
      {:error, :tool_round_limit}
    else
      case request(:post, "/chat/completions", build_body(messages, ctx, system)) do
        {:ok, body} ->
          with {:ok, %{"choices" => [choice | _]}} <- Jason.decode(body),
               %{"message" => message} <- choice do
            handle_message(message, messages, ctx, system, round, acc_tool_calls)
          else
            _ -> {:error, :invalid_response}
          end

        {:error, reason} ->
          {:error, reason}
      end
    end
  end

  defp handle_message(message, messages, ctx, system, round, acc_tool_calls) do
    tool_calls = message["tool_calls"] || []

    if tool_calls == [] do
      {:ok,
       %{
         reply: message["content"] || "",
         tool_calls: Enum.reverse(acc_tool_calls),
         model: AI.current_settings().model
       }}
    else
      {next_messages, new_calls} =
        Enum.reduce(tool_calls, {messages ++ [tool_call_message(message)], []}, fn call,
                                                                                   {msgs, calls} ->
          {result_content, is_error} = run_tool_call(call, ctx)

          tool_msg = %{
            "role" => "tool",
            "tool_call_id" => call["id"],
            "content" => result_content
          }

          summary = %{
            name: get_in(call, ["function", "name"]),
            arguments: parse_arguments(call),
            is_error: is_error
          }

          {msgs ++ [tool_msg], [summary | calls]}
        end)

      completion(next_messages, ctx, system, round + 1, new_calls ++ acc_tool_calls)
    end
  end

  defp tool_call_message(message) do
    %{
      "role" => "assistant",
      "content" => message["content"],
      "tool_calls" => message["tool_calls"]
    }
  end

  defp run_tool_call(call, ctx) do
    name = get_in(call, ["function", "name"])
    args = parse_arguments(call)

    try do
      case Mcp.call_tool(name, args, ctx) do
        {:ok, %{structuredContent: payload, isError: is_error}} ->
          {Jason.encode!(payload), is_error}

        {:ok, other} ->
          {Jason.encode!(other), false}

        {:error, reason} ->
          {Jason.encode!(%{error: to_string(reason)}), true}
      end
    rescue
      e ->
        Logger.warning("AI chat tool #{inspect(name)} failed: #{inspect(e)}")
        {Jason.encode!(%{error: "tool_failed"}), true}
    end
  end

  defp parse_arguments(call) do
    case get_in(call, ["function", "arguments"]) do
      args when is_binary(args) ->
        case Jason.decode(args) do
          {:ok, decoded} when is_map(decoded) -> decoded
          _ -> %{}
        end

      args when is_map(args) ->
        args

      _ ->
        %{}
    end
  end

  defp system_prompt do
    case AI.setting_value(:custom_instructions) do
      instructions when is_binary(instructions) and instructions != "" ->
        @system_prompt <> "\n\nAdditional instructions from the administrator:\n" <> instructions

      _ ->
        @system_prompt
    end
  end

  defp build_body(messages, ctx, system) do
    settings = AI.current_settings()

    %{
      model: settings.model,
      messages: [%{"role" => "system", "content" => system} | normalize_messages(messages)],
      tools: openai_tools(ctx),
      tool_choice: "auto"
    }
    |> maybe_put(:temperature, settings.temperature)
    |> maybe_put(:max_tokens, settings.max_tokens)
  end

  defp maybe_put(body, _key, value) when value in [nil, ""], do: body
  defp maybe_put(body, key, value), do: Map.put(body, key, value)

  defp normalize_messages(messages) do
    Enum.flat_map(messages, fn
      %{"role" => role, "content" => content}
      when role in ["user", "assistant"] and is_binary(content) ->
        [%{"role" => role, "content" => content}]

      %{role: role, content: content} when role in ["user", "assistant"] and is_binary(content) ->
        [%{"role" => to_string(role), "content" => content}]

      _ ->
        []
    end)
  end

  defp openai_tools(ctx) do
    ctx
    |> Mcp.tools()
    |> Enum.map(fn tool ->
      %{
        type: "function",
        function: %{
          name: tool.name,
          description: tool.description,
          parameters: tool.inputSchema
        }
      }
    end)
  end

  defp request(method, path, body) do
    settings = AI.current_settings()
    base = settings.base_url |> to_string() |> String.trim_trailing("/")
    url = base <> path

    headers = request_headers(settings)

    request =
      case method do
        :get -> Finch.build(:get, url, headers)
        :post -> Finch.build(:post, url, headers, Jason.encode!(body))
      end

    case Finch.request(request, BlockchainApp.Finch, receive_timeout: @request_timeout) do
      {:ok, %Finch.Response{status: status, body: resp_body}}
      when status in 200..299 ->
        {:ok, resp_body}

      {:ok, %Finch.Response{status: status, body: resp_body}} ->
        Logger.warning(
          "AI request to #{url} failed: HTTP #{status} #{String.slice(to_string(resp_body), 0, 300)}"
        )

        {:error, {:http_error, status, provider_message(resp_body)}}

      {:error, reason} ->
        Logger.warning("AI request to #{url} failed: #{inspect(reason)}")
        {:error, :request_failed}
    end
  end

  # Extra headers may carry provider-specific auth (e.g. `authorization`),
  # so an explicit `authorization` in extra_headers replaces the Bearer default.
  defp request_headers(settings) do
    extra = AI.extra_headers()
    extra_names = MapSet.new(extra, &String.downcase(elem(&1, 0)))

    base =
      if settings.api_key_set and not MapSet.member?(extra_names, "authorization") do
        [{"authorization", "Bearer " <> to_string(AI.api_key())}]
      else
        []
      end

    [{"content-type", "application/json"}] ++
      base ++ Enum.map(extra, fn {name, value} -> {name, value} end)
  end

  defp provider_message(resp_body) do
    case Jason.decode(resp_body) do
      {:ok, %{"error" => %{"message" => message}}} when is_binary(message) ->
        String.slice(message, 0, 300)

      _ ->
        String.slice(to_string(resp_body), 0, 300)
    end
  end
end
