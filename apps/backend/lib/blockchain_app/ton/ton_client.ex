defmodule BlockchainApp.Ton.TonClient do
  @moduledoc "TonConsole TON REST API client"

  require Logger

  @receive_timeout 8_000

  defp config,
    do:
      Application.get_env(
        :blockchain_app,
        :ton_client,
        Application.get_env(:blockchain_app, :ton)
      )

  defp base_url, do: config()[:base_url]
  defp api_key, do: config()[:api_key]

  def get_transactions(account, limit \\ 50, start_utime \\ nil, end_utime \\ nil, network \\ nil)
      when is_binary(account) and is_integer(limit) and limit > 0 do
    url = "#{get_base_url(network)}/v2/accounts/#{account}/events"

    params =
      []
      |> is_put("limit", limit)
      |> is_put("start_utime", start_utime)
      |> is_put("end_utime", end_utime)

    Logger.info("Getting transactions for: #{account}")
    rest_request(url, params)
  end

  def get_jetton_transfers(
        owner_address,
        jetton_master,
        limit \\ 50,
        start_utime \\ nil,
        end_utime \\ nil,
        network \\ nil
      )
      when is_binary(owner_address) and is_binary(jetton_master) and is_integer(limit) and
             limit > 0 do
    url = "#{get_base_url(network)}/v2/accounts/#{owner_address}/jettons/history"

    params =
      []
      |> is_put("jetton_master", jetton_master)
      |> is_put("limit", limit)
      |> is_put("start_utime", start_utime)
      |> is_put("end_utime", end_utime)

    Logger.info("Getting jetton transfers for: #{owner_address}")
    rest_request(url, params)
  end

  def get_account_info(address, network \\ nil) when is_binary(address) do
    url = "#{get_base_url(network)}/v2/accounts/#{address}"

    Logger.info("Getting account info for: #{address}")
    rest_request(url, [])
  end

  def get_account_public_key(address, network \\ nil) when is_binary(address) do
    url = "#{get_base_url(network)}/v2/accounts/#{address}/publickey"

    Logger.info("Getting public key for: #{address}")
    rest_request(url, [])
  end

  defp rest_request(url, params) when is_list(params) do
    query_string = URI.encode_query(params)
    full_url = if query_string == "", do: url, else: "#{url}?#{query_string}"

    headers = [
      {"content-type", "application/json"},
      {"Authorization", "Bearer #{api_key()}"}
    ]

    Logger.info("TON REST Request: #{full_url}")

    case perform_request(full_url, headers) do
      {:error, {:http_error, 401, _}} ->
        Logger.warning("TON REST 401 with API key, retrying without Authorization")
        perform_request(full_url, [{"content-type", "application/json"}])

      other ->
        other
    end
  end

  defp perform_request(full_url, headers) do
    request = Finch.build(:get, full_url, headers)

    case Finch.request(request, BlockchainApp.Finch, receive_timeout: @receive_timeout) do
      {:ok, %Finch.Response{status: 200, body: response_body}} ->
        Logger.info("TON REST Response: #{response_body}")
        decode_response(response_body)

      {:ok, %Finch.Response{status: status, body: response_body}} ->
        Logger.error("TON REST HTTP Error: #{status}, Body: #{response_body}")
        {:error, {:http_error, status, response_body}}

      {:error, reason} ->
        Logger.error("TON REST Request Error: #{inspect(reason)}")
        {:error, reason}
    end
  end

  defp decode_response(body) do
    case Jason.decode(body) do
      {:ok, %{"error" => error}} -> {:error, {:api_error, error}}
      {:ok, decoded} -> {:ok, decoded}
      {:error, reason} -> {:error, {:json_decode_error, reason}}
    end
  end

  defp get_base_url(network) when is_map(network) do
    if Map.get(network, :testnet, false) do
      "https://testnet.tonapi.io"
    else
      "https://tonapi.io"
    end
  end

  defp get_base_url(_network), do: base_url()

  defp is_put(list, _key, nil), do: list
  defp is_put(list, key, value) when is_integer(value), do: [{key, value} | list]
  defp is_put(list, key, value) when is_binary(value), do: [{key, value} | list]
end
