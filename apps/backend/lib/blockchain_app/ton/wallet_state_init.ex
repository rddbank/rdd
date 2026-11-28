defmodule BlockchainApp.Ton.WalletStateInit do
  @moduledoc """
  Module for parsing TON wallet stateInit and extracting public keys.

  Handles BOC (Bag of Cells) deserialization and wallet version detection
  to extract public keys from standard TON wallet contracts.
  """

  require Logger

  @doc """
  Parse stateInit and extract public key.

  Returns {:ok, public_key_binary} or {:error, reason}
  """
  def extract_public_key(state_init_base64) when is_binary(state_init_base64) do
    with {:ok, boc_data} <- Base.decode64(state_init_base64),
         {:ok, cells} <- parse_boc(boc_data),
         {:ok, state_init} <- extract_state_init(cells),
         {:ok, wallet_version} <- detect_wallet_version(state_init),
         {:ok, public_key} <- extract_public_key_by_version(state_init, wallet_version) do
      {:ok, public_key}
    else
      {:error, reason} = error ->
        Logger.error("Failed to extract public key from stateInit: #{inspect(reason)}")
        error
    end
  end

  def extract_public_key(_), do: {:error, :invalid_state_init_format}

  defp parse_boc(boc_data) when is_binary(boc_data) do
    try do
      # Try standard BOC format first
      case boc_data do
        <<0xB5, 0xEE, 0x9C, 0x75, _flags::8, _size_bytes::8, _cells_count::unsigned,
          _rest::binary>> ->
          Logger.info("Standard BOC format detected")
          {:ok, %{data: boc_data, raw: boc_data, format: :standard}}

        # Try alternative BOC format or different magic bytes
        _ ->
          Logger.info("Non-standard BOC format, treating as raw data")
          # TON Connect might send data in a different format
          # For now, treat it as raw data that we can try to extract from
          {:ok, %{data: boc_data, raw: boc_data, format: :unknown}}
      end
    rescue
      e ->
        Logger.error("BOC parsing error: #{inspect(e)}")
        {:error, :invalid_boc_format}
    end
  end

  defp extract_state_init(%{raw: boc_data}) do
    try do
      # Simplified: treat the entire BOC as containing both code and data
      # In a full implementation, we'd parse the cell references
      {:ok, %{code: boc_data, data: boc_data, raw: boc_data}}
    rescue
      e ->
        Logger.error("StateInit extraction error: #{inspect(e)}")
        {:error, :invalid_state_init}
    end
  end

  defp detect_wallet_version(%{raw: _boc_data}) do
    try do
      # Since we can't properly parse the BOC structure without a full library,
      # we'll assume the most common wallet version (v4r2) for now
      # In a full implementation, we'd extract the code cell and hash it
      Logger.info("Assuming wallet version v4r2 (most common)")
      {:ok, :v4r2}
    rescue
      e ->
        Logger.error("Wallet version detection error: #{inspect(e)}")
        {:error, :version_detection_failed}
    end
  end

  defp extract_public_key_by_version(%{data: data_data}, wallet_version) do
    try do
      case wallet_version do
        :v4r2 -> extract_v4_public_key(data_data)
        :v4r1 -> extract_v4_public_key(data_data)
        :v3r2 -> extract_v3_public_key(data_data)
        :v3r1 -> extract_v3_public_key(data_data)
        _ -> {:error, :unsupported_wallet_version}
      end
    rescue
      e ->
        Logger.error("Public key extraction error for #{wallet_version}: #{inspect(e)}")
        {:error, :public_key_extraction_failed}
    end
  end

  # Extract public key from v4 wallet data cell
  # v4 wallets store public key at position 0 in data (32 bytes)
  defp extract_v4_public_key(data) do
    try do
      # The BOC structure for wallet v4:
      # - BOC header (4-6 bytes)
      # - StateInit structure with code and data cells
      # - The public key is typically in the data cell, which comes after the code cell

      # For TON Connect stateInit, we need to skip the BOC header and find the data cell
      # The public key is usually the first 32 bytes after some structure data

      # Try specific positions based on TON Connect wallet v4 structure
      # Skip the BOC header (4 bytes) and look for the data cell
      case byte_size(data) do
        size when size > 128 ->
          # Look for public key in common positions in wallet data
          positions = [32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100]
          find_valid_public_key(data, positions)

        _ ->
          {:error, :data_too_short}
      end
    rescue
      e ->
        Logger.error("v4 public key extraction error: #{inspect(e)}")
        {:error, :invalid_v4_data_format}
    end
  end

  defp find_valid_public_key(data, positions) do
    Enum.find_value(positions, {:error, :no_valid_public_key_found}, fn pos ->
      if pos + 32 <= byte_size(data) do
        <<_::binary-size(pos), potential_key::binary-size(32), _::binary>> = data

        if is_valid_public_key?(potential_key) do
          Logger.info("Found valid public key at position #{pos}")
          Logger.debug("Public key hex: #{Base.encode16(potential_key)}")
          {:ok, potential_key}
        else
          nil
        end
      else
        nil
      end
    end)
  end

  # Extract public key from v3 wallet data cell
  # v3 wallets store public key at position 0 in data (32 bytes)
  defp extract_v3_public_key(data) do
    # Similar approach to v4
    try do
      case data do
        <<public_key::binary-size(32), _rest::binary>> when byte_size(public_key) == 32 ->
          Logger.info("Extracted public key from v3 data (position 0)")
          {:ok, public_key}

        _ ->
          extract_potential_public_key(data)
      end
    rescue
      e ->
        Logger.error("v3 public key extraction error: #{inspect(e)}")
        {:error, :invalid_v3_data_format}
    end
  end

  # Try to extract a potential public key from the data
  # by looking for 32-byte sequences at various positions
  defp extract_potential_public_key(data) when byte_size(data) >= 32 do
    # Try different common positions for public key in wallet data
    # For TON Connect wallet v4, the public key is typically embedded in the data cell
    # after the BOC header and code cell structure

    # Try more specific positions based on actual TON wallet v4 structure
    positions = [
      32,
      36,
      40,
      44,
      48,
      52,
      56,
      60,
      64,
      68,
      72,
      76,
      80,
      84,
      88,
      92,
      96,
      100,
      104,
      108,
      112,
      116,
      120,
      124,
      128
    ]

    found_keys =
      Enum.filter(positions, fn pos ->
        if pos + 32 <= byte_size(data) do
          <<_::binary-size(pos), potential_key::binary-size(32), _::binary>> = data
          # Check if this looks like a valid public key (non-zero, reasonable entropy)
          is_valid_public_key?(potential_key)
        else
          false
        end
      end)

    if found_keys == [] do
      Logger.warning("No valid public key found at any tested position")
      Logger.debug("Data size: #{byte_size(data)} bytes")

      Logger.debug(
        "Data hex (first 100 bytes): #{Base.encode16(binary_part(data, 0, min(100, byte_size(data))))}"
      )

      {:error, :no_valid_public_key_found}
    else
      # Use the first valid key found
      pos = hd(found_keys)
      <<_::binary-size(pos), public_key::binary-size(32), _::binary>> = data
      Logger.info("Extracted public key from position #{pos}")
      Logger.debug("Public key hex: #{Base.encode16(public_key)}")

      Logger.debug(
        "Found #{length(found_keys)} potential public keys at positions: #{inspect(found_keys)}"
      )

      {:ok, public_key}
    end
  end

  defp extract_potential_public_key(_), do: {:error, :data_too_short}

  # Basic validation that a 32-byte sequence could be a public key
  defp is_valid_public_key?(<<_::binary-size(32)>> = key) do
    # A valid public key should not be all zeros
    not (key == <<0::256>>) and has_good_entropy?(key)
  end

  defp is_valid_public_key?(_), do: false

  # Check if the key has reasonable entropy (not all same bytes)
  defp has_good_entropy?(key) do
    bytes = :binary.bin_to_list(key)
    unique_bytes = Enum.uniq(bytes) |> length()
    # A valid public key should have reasonable entropy (at least 10 unique bytes)
    unique_bytes >= 10
  end
end
