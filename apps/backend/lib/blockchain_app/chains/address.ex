defmodule BlockchainApp.Chains.Address do
  @moduledoc false

  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Ton.Address, as: TonAddress

  def normalize(address, %Network{} = network) do
    normalize(address, network.name, testnet: network.testnet)
  end

  def normalize(address, network_name, opts \\ [])

  def normalize(address, network_name, opts) when is_binary(network_name) do
    case normalize_optional_string(address) do
      nil ->
        {:error, :empty_address}

      trimmed ->
        case normalize_network_name(network_name) do
          :ton ->
            TonAddress.normalize(trimmed,
              format: :user_friendly,
              testnet: Keyword.get(opts, :testnet)
            )

          :unsupported ->
            {:error, {:unsupported_network, network_name}}
        end
    end
  end

  def normalize(_address, _network_name, _opts), do: {:error, {:unsupported_network, nil}}

  def validate_supported(address) do
    case normalize_optional_string(address) do
      nil ->
        {:error, :empty_address}

      trimmed ->
        if TonAddress.valid?(trimmed) do
          {:ok, trimmed}
        else
          {:error, :invalid_supported_blockchain_address}
        end
    end
  end

  def equal?(left, right, %Network{} = network) do
    equal?(left, right, network.name, testnet: network.testnet)
  end

  def equal?(left, right, network_name, opts \\ [])

  def equal?(left, right, network_name, opts) when is_binary(network_name) do
    with {:ok, normalized_left} <- normalize(left, network_name, opts),
         {:ok, normalized_right} <- normalize(right, network_name, opts) do
      equal_normalized(normalized_left, normalized_right, network_name)
    end
  end

  def equal?(_left, _right, _network_name, _opts), do: {:error, {:unsupported_network, nil}}

  def error_message(:empty_address), do: "address is empty"

  def error_message(:invalid_supported_blockchain_address),
    do: "address is not a valid supported blockchain address"

  def error_message({:unsupported_network, network_name}),
    do: "network #{inspect(network_name)} is not supported"

  def error_message(reason) do
    TonAddress.error_message(reason)
  rescue
    FunctionClauseError -> "address is invalid"
  end

  defp equal_normalized(left, right, network_name) do
    case normalize_network_name(network_name) do
      :ton -> {:ok, TonAddress.equal?(left, right)}
      :unsupported -> {:error, {:unsupported_network, network_name}}
    end
  end

  defp normalize_network_name(network_name) do
    case network_name |> String.trim() |> String.downcase() do
      "ton" -> :ton
      _ -> :unsupported
    end
  end

  defp normalize_optional_string(value) when is_binary(value) do
    case String.trim(value) do
      "" -> nil
      trimmed -> trimmed
    end
  end

  defp normalize_optional_string(_), do: nil
end
