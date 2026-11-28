defmodule BlockchainApp.Ton.Address do
  import Bitwise

  @friendly_address_length 48
  @bounceable_flag 0x11
  @non_bounceable_flag 0x51

  def normalize(address, opts \\ []) do
    target_format = Keyword.get(opts, :format, :raw)
    testnet = Keyword.get(opts, :testnet)

    with {:ok, parsed} <- parse(address),
         :ok <- validate_network(parsed, testnet),
         {:ok, formatted} <- format_address(parsed, target_format) do
      {:ok, formatted}
    end
  end

  def valid?(address, opts \\ []) do
    match?({:ok, _}, normalize(address, opts))
  end

  def equal?(left, right) do
    with {:ok, left_raw} <- normalize(left, format: :raw),
         {:ok, right_raw} <- normalize(right, format: :raw) do
      left_raw == right_raw
    else
      _ -> false
    end
  end

  def error_message(:empty_address), do: "address is empty"
  def error_message(:invalid_workchain), do: "address has invalid workchain"
  def error_message(:invalid_account_id), do: "address has invalid account id"
  def error_message(:invalid_friendly_length), do: "address has invalid length"
  def error_message(:invalid_friendly_encoding), do: "address has invalid base64 encoding"
  def error_message(:invalid_friendly_checksum), do: "address checksum is invalid"
  def error_message(:invalid_friendly_flags), do: "address has invalid flags"

  def error_message(:testnet_only_address_not_allowed),
    do: "testnet-only address is not allowed for this network"

  def error_message(:unsupported_output_format), do: "unsupported address output format"
  def error_message(:invalid_address), do: "address is invalid"

  def error_message(other) when is_atom(other) do
    other
    |> Atom.to_string()
    |> String.replace("_", " ")
  end

  def parse(address) when is_binary(address) do
    trimmed = String.trim(address)

    cond do
      trimmed == "" ->
        {:error, :empty_address}

      String.contains?(trimmed, ":") ->
        parse_raw(trimmed)

      true ->
        parse_friendly(trimmed)
    end
  end

  def parse(_), do: {:error, :invalid_address}

  defp parse_raw(address) do
    case Regex.run(~r/\A(-?\d+):([0-9a-fA-F]{64})\z/, address) do
      [_, workchain_raw, account_id] ->
        with {workchain_id, ""} <- Integer.parse(workchain_raw),
             true <- workchain_id in -128..127 do
          {:ok,
           %{
             format: :raw,
             raw: "#{workchain_id}:#{String.downcase(account_id)}",
             workchain_id: workchain_id,
             account_id: String.downcase(account_id),
             bounceable: nil,
             testnet_only: nil
           }}
        else
          _ -> {:error, :invalid_workchain}
        end

      nil ->
        {:error, :invalid_address}
    end
  end

  defp parse_friendly(address) when byte_size(address) != @friendly_address_length,
    do: {:error, :invalid_friendly_length}

  defp parse_friendly(address) do
    with {:ok, decoded} <- decode_friendly(address),
         true <- byte_size(decoded) == 36 || {:error, :invalid_friendly_length},
         <<flags, workchain_raw, account_id::binary-size(32), checksum::binary-size(2)>> <-
           decoded,
         true <-
           valid_checksum?(<<flags, workchain_raw, account_id::binary-size(32)>>, checksum) ||
             {:error, :invalid_friendly_checksum},
         {:ok, bounceable, testnet_only} <- parse_flags(flags) do
      workchain_id = decode_workchain(workchain_raw)
      raw = "#{workchain_id}:#{Base.encode16(account_id, case: :lower)}"

      {:ok,
       %{
         format: :user_friendly,
         raw: raw,
         workchain_id: workchain_id,
         account_id: Base.encode16(account_id, case: :lower),
         bounceable: bounceable,
         testnet_only: testnet_only
       }}
    else
      {:error, reason} -> {:error, reason}
      _ -> {:error, :invalid_address}
    end
  end

  defp decode_friendly(address) do
    case Base.url_decode64(address, padding: false) do
      {:ok, decoded} ->
        {:ok, decoded}

      :error ->
        case Base.decode64(address, padding: false) do
          {:ok, decoded} -> {:ok, decoded}
          :error -> {:error, :invalid_friendly_encoding}
        end
    end
  end

  defp parse_flags(flags) do
    testnet_only = (flags &&& 0x80) == 0x80
    base_flags = flags &&& 0x7F

    case base_flags do
      @bounceable_flag -> {:ok, true, testnet_only}
      @non_bounceable_flag -> {:ok, false, testnet_only}
      _ -> {:error, :invalid_friendly_flags}
    end
  end

  defp validate_network(_parsed, nil), do: :ok

  defp validate_network(%{testnet_only: true}, false),
    do: {:error, :testnet_only_address_not_allowed}

  defp validate_network(_parsed, _testnet), do: :ok

  defp format_address(%{raw: raw}, :raw), do: {:ok, raw}

  defp format_address(
         %{
           workchain_id: workchain_id,
           account_id: account_id,
           bounceable: bounceable,
           testnet_only: testnet_only
         },
         :user_friendly
       ) do
    flags =
      case bounceable do
        false -> @non_bounceable_flag
        _ -> @bounceable_flag
      end

    flags = if testnet_only, do: flags ||| 0x80, else: flags

    payload =
      <<flags, encode_workchain(workchain_id), Base.decode16!(String.upcase(account_id))::binary>>

    checksum = crc16_ccitt(payload)

    {:ok, Base.url_encode64(payload <> checksum, padding: false)}
  end

  defp format_address(_, _), do: {:error, :unsupported_output_format}

  defp valid_checksum?(payload, checksum), do: crc16_ccitt(payload) == checksum

  defp crc16_ccitt(data) when is_binary(data) do
    crc =
      data
      |> :binary.bin_to_list()
      |> Enum.reduce(0x0000, fn byte, acc ->
        acc = bxor(acc, byte <<< 8)

        Enum.reduce(1..8, acc, fn _, inner ->
          if (inner &&& 0x8000) != 0 do
            bxor(inner <<< 1 &&& 0xFFFF, 0x1021)
          else
            inner <<< 1 &&& 0xFFFF
          end
        end)
      end)

    <<crc::16-big>>
  end

  defp decode_workchain(byte) when byte >= 128, do: byte - 256
  defp decode_workchain(byte), do: byte
  defp encode_workchain(workchain_id) when workchain_id < 0, do: 256 + workchain_id
  defp encode_workchain(workchain_id), do: workchain_id
end
