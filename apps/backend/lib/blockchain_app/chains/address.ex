defmodule BlockchainApp.Chains.Address do
  @moduledoc false

  import Bitwise

  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Ton.Address, as: TonAddress

  @chains [:ton, :ethereum, :tron, :solana, :bitcoin]

  @evm_address ~r/^0x[0-9a-fA-F]{40}$/
  @tron_address ~r/^T[1-9A-HJ-NP-Za-km-z]{33}$/
  @solana_address ~r/^[1-9A-HJ-NP-Za-km-z]{32,44}$/
  @bitcoin_segwit ~r/^bc1[02-9ac-hj-np-z]{11,71}$/i
  @bitcoin_legacy ~r/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/

  @b58_alphabet "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
  @bech32_charset "qpzry9x8gf2tvdw0s3jn54khce6mua7l"
  @bech32_gen [0x3B6A57B2, 0x26508E6D, 0x1EA119FA, 0x3D4233DD, 0x2A1462B3]
  @bech32m_const 0x2BC830A3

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

          chain ->
            normalize_chain(trimmed, chain)
        end
    end
  end

  def normalize(_address, _network_name, _opts), do: {:error, {:unsupported_network, nil}}

  def validate_supported(address) do
    case normalize_optional_string(address) do
      nil ->
        {:error, :empty_address}

      trimmed ->
        ton_valid? = match?({:ok, _}, TonAddress.normalize(trimmed))

        if ton_valid? or
             Enum.any?(@chains, &(normalize_chain(trimmed, &1) |> elem(0) == :ok)) do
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

  defp normalize_chain(trimmed, :ethereum) do
    if Regex.match?(@evm_address, trimmed) do
      {:ok, String.downcase(trimmed)}
    else
      {:error, :invalid_ethereum_address}
    end
  end

  defp normalize_chain(trimmed, :tron) do
    if Regex.match?(@tron_address, trimmed) and
         match?({:ok, _}, base58check_payload(trimmed, [0x41])) do
      {:ok, trimmed}
    else
      {:error, :invalid_tron_address}
    end
  end

  defp normalize_chain(trimmed, :solana) do
    with true <- Regex.match?(@solana_address, trimmed),
         bytes when is_binary(bytes) <- base58_decode(trimmed),
         true <- byte_size(bytes) == 32 do
      {:ok, trimmed}
    else
      _ -> {:error, :invalid_solana_address}
    end
  end

  defp normalize_chain(trimmed, :bitcoin) do
    cond do
      Regex.match?(@bitcoin_segwit, trimmed) ->
        if valid_bitcoin_segwit?(trimmed) do
          {:ok, String.downcase(trimmed)}
        else
          {:error, :invalid_bitcoin_address}
        end

      Regex.match?(@bitcoin_legacy, trimmed) ->
        if match?({:ok, _}, base58check_payload(trimmed, [0x00, 0x05])) do
          {:ok, trimmed}
        else
          {:error, :invalid_bitcoin_address}
        end

      true ->
        {:error, :invalid_bitcoin_address}
    end
  end

  defp normalize_chain(_trimmed, _chain), do: {:error, :invalid_address}

  # --- TRON / Bitcoin legacy: base58check with a 20-byte payload ---

  defp base58check_payload(address, prefixes) do
    with bytes when is_binary(bytes) <- base58_decode(address),
         true <- byte_size(bytes) == 25,
         <<prefix, payload::binary-size(20), checksum::binary-size(4)>> <- bytes,
         true <- prefix in prefixes,
         body = <<prefix, payload::binary>>,
         <<expected::binary-size(4)>> <-
           binary_part(:crypto.hash(:sha256, :crypto.hash(:sha256, body)), 0, 4),
         true <- expected == checksum do
      {:ok, payload}
    else
      _ -> :error
    end
  end

  defp base58_decode(value) do
    value
    |> String.to_charlist()
    |> Enum.reduce_while({0, true}, fn c, {int, _valid} ->
      case :binary.match(@b58_alphabet, <<c>>) do
        {pos, 1} -> {:cont, {int * 58 + pos, true}}
        :nomatch -> {:halt, {int, false}}
      end
    end)
    |> case do
      {int, true} -> int_to_bytes(int, leading_ones(value))
      _ -> nil
    end
  end

  defp leading_ones(value) do
    value
    |> String.graphemes()
    |> Enum.take_while(&(&1 == "1"))
    |> length()
  end

  defp int_to_bytes(0, zeros), do: :binary.copy(<<0>>, zeros)

  defp int_to_bytes(int, zeros) do
    :binary.copy(<<0>>, zeros) <> :binary.list_to_bin(int_to_bytes_list(int, []))
  end

  defp int_to_bytes_list(0, acc), do: acc
  defp int_to_bytes_list(int, acc), do: int_to_bytes_list(div(int, 256), [rem(int, 256) | acc])

  # --- Bitcoin segwit: bech32 / bech32m (BIP-173 / BIP-350) ---

  defp valid_bitcoin_segwit?(address) do
    with {:ok, hrp, values} <- bech32_split(address),
         {:ok, version, program} <- bech32_program(hrp, values) do
      (version == 0 and byte_size(program) in [20, 32]) or
        (version == 1 and byte_size(program) == 32)
    else
      _ -> false
    end
  end

  defp bech32_split(address) do
    downcased = String.downcase(address)

    with true <- byte_size(downcased) >= 8 and byte_size(downcased) <= 90,
         matches when matches != [] <- :binary.matches(downcased, "1"),
         {pos, 1} <- List.last(matches),
         hrp = binary_part(downcased, 0, pos),
         true <- hrp != "" do
      data_size = byte_size(downcased) - pos - 1
      data = binary_part(downcased, pos + 1, data_size)

      with true <- data_size >= 6,
           pairs <- for(<<c <- data>>, do: :binary.match(@bech32_charset, <<c>>)),
           false <- Enum.any?(pairs, &(&1 == :nomatch)),
           values <- Enum.map(pairs, &elem(&1, 0)) do
        {:ok, hrp, values}
      else
        _ -> :error
      end
    else
      _ -> :error
    end
  end

  defp bech32_program(hrp, values) do
    with {:ok, variant} <- bech32_variant(bech32_polymod(hrp, values)),
         data when data != [] <- Enum.take(values, length(values) - 6),
         [version | program_values] <- data,
         {:ok, program} <- convert_bits_5_to_8(program_values) do
      if (variant == :bech32 and version != 0) or
           (variant == :bech32m and version != 1) do
        :error
      else
        {:ok, version, program}
      end
    else
      _ -> :error
    end
  end

  defp bech32_variant(polymod) do
    cond do
      polymod == 1 -> {:ok, :bech32}
      polymod == @bech32m_const -> {:ok, :bech32m}
      true -> :error
    end
  end

  defp bech32_polymod(hrp, values) do
    hrp_values =
      for(<<c <- hrp>>, into: [], do: div(c, 32)) ++
        [0] ++ for(<<c <- hrp>>, into: [], do: rem(c, 32))

    (hrp_values ++ values)
    |> Enum.reduce(1, &bech32_polymod_step/2)
  end

  defp bech32_polymod_step(value, chk) do
    top = div(chk, 33_554_432)
    chk = Bitwise.bxor((chk &&& 33_554_431) <<< 5, value)

    Enum.reduce(0..4, chk, fn i, acc ->
      if (top &&& Bitwise.bsl(1, i)) != 0 do
        Bitwise.bxor(acc, Enum.at(@bech32_gen, i))
      else
        acc
      end
    end)
  end

  defp convert_bits_5_to_8(values) do
    case convert_bits(values, 5, 8, false) do
      {:ok, bytes} -> {:ok, IO.iodata_to_binary(bytes)}
      :error -> :error
    end
  end

  defp convert_bits(data, from, to, pad) do
    maxv = Bitwise.bsl(1, to) - 1

    {ret, acc, bits} =
      Enum.reduce(data, {[], 0, 0}, fn value, {ret, acc, bits} ->
        acc = acc * Bitwise.bsl(1, from) + value
        bits = bits + from
        emit_bits(ret, acc, bits, to, maxv)
      end)

    cond do
      pad and bits > 0 ->
        {:ok, Enum.reverse([acc <<< (to - bits) &&& maxv | ret])}

      not pad and (bits >= from or (acc <<< (to - bits) &&& maxv) != 0) ->
        :error

      true ->
        {:ok, Enum.reverse(ret)}
    end
  end

  defp emit_bits(ret, acc, bits, to, maxv) when bits >= to do
    bits = bits - to
    byte = Bitwise.bsr(acc, bits) &&& maxv
    masked = acc &&& Bitwise.bsl(1, bits) - 1
    emit_bits([byte | ret], masked, bits, to, maxv)
  end

  defp emit_bits(ret, acc, bits, _to, _maxv), do: {ret, acc, bits}

  defp equal_normalized(left, right, network_name) do
    case normalize_network_name(network_name) do
      :ton -> {:ok, TonAddress.equal?(left, right)}
      :unsupported -> {:error, {:unsupported_network, network_name}}
      _chain -> {:ok, left == right}
    end
  end

  defp normalize_network_name(network_name) do
    case network_name |> String.trim() |> String.downcase() do
      "ton" -> :ton
      "ethereum" -> :ethereum
      "tron" -> :tron
      "solana" -> :solana
      "bitcoin" -> :bitcoin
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

  def error_message(:empty_address), do: "address is empty"

  def error_message(:invalid_supported_blockchain_address),
    do: "address is not a valid supported blockchain address"

  def error_message(:invalid_ethereum_address), do: "address is not a valid Ethereum address"
  def error_message(:invalid_tron_address), do: "address is not a valid Tron address"
  def error_message(:invalid_solana_address), do: "address is not a valid Solana address"
  def error_message(:invalid_bitcoin_address), do: "address is not a valid Bitcoin address"
  def error_message(:invalid_address), do: "address is invalid"

  def error_message({:unsupported_network, network_name}),
    do: "network #{inspect(network_name)} is not supported"

  def error_message(reason) do
    TonAddress.error_message(reason)
  rescue
    FunctionClauseError -> "address is invalid"
  end
end
