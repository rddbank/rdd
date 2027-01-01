defmodule BlockchainApp.Auth.TonProof do
  @moduledoc """
  TON Connect `ton_proof` (v2) verification.

  Verifies the proof object returned by the wallet in `connectItems.tonProof`
  during connection, following the TON Connect specification:

      message = utf8("ton-proof-item-v2/") ++ Address ++ AppDomain ++
                Timestamp ++ Payload

      signature = Ed25519Sign(privkey,
        sha256(0xffff ++ utf8("ton-connect") ++ sha256(message)))

  The public key is resolved from `walletStateInit`: known wallet code hashes
  map to fixed data-cell layouts, WalletTg falls back to the on-chain
  `get_public_key` getter.
  """

  require Logger

  alias BlockchainApp.Ton.Address
  alias BlockchainApp.Ton.TonClient

  @ton_proof_prefix "ton-proof-item-v2/"
  @ton_connect_prefix "ton-connect"

  # WalletTg trampoline code hash. Its StateInit key can be stale after
  # rotation, so the live `get_public_key` getter is used instead.
  @wallet_tg_code_hash "9149ae51c1e4689710cebf7830297b16acfbadb363a920a537893e7ffeeca768"

  # Code cell hash (hex) => bit offset of the 256-bit public key inside the
  # wallet data cell. Layouts per @ton/ton WalletContractV* definitions:
  #   v1/v2: seqno(32) + pubkey(256)                     -> offset 32
  #   v3/v4: seqno(32) + wallet_id(32) + pubkey(256)     -> offset 64
  #   v5beta: sig_allowed(1) + seqno(32) + wallet_id(80) -> offset 113
  #   v5r1:  sig_allowed(1) + seqno(32) + wallet_id(32)  -> offset 65
  @wallet_pubkey_offsets %{
    "a0cfc2c48aee16a271f2cfc0b7382d81756cecb1017d077faaab3bb602f6868c" => 32,
    "d4902fcc9fad74698fa8e353220a68da0dcf72e32bcb2eb9ee04217c17d3062c" => 32,
    "587cc789eff1c84f46ec3797e45fc809a14ff5ae24f1e0c7a6a99cc9dc9061ff" => 32,
    "5c9a5e68c108e18721a07c42f9956bfb39ad77ec6d624b60c576ec88eee65329" => 32,
    "fe9530d3243853083ef2ef0b4c2908c0abf6fa1c31ea243aacaa5bf8c7d753f1" => 32,
    "b61041a58a7980b946e8fb9e198e3c904d24799ffa36574ea4251c41a566f581" => 64,
    "84dafa449f98a6987789ba232358072bc0f76dc4524002a5d0918b9a75d2d599" => 64,
    "64dd54805522c5be8a9db59cea0105ccf0d08786ca79beb8cb79e880a8d7322d" => 64,
    "feb5ff6820e2ff0d9483e7e0d62c817d846789fb4ae580c878866d959dabd5c0" => 64,
    "f3d7ca53493deedac28b381986a849403cbac3d2c584779af081065af0ac4b93" => 113,
    "20834b7b72b112147e1b2fb457b84e74d1a30f04f737d4f62a668e9552d2b72f" => 65
  }

  # TON Connect signature domains: mainnet (-239) and testnet (-3) use the
  # empty domain; other global ids use the L2 domain.
  @empty_domain_chains ["-239", "-3"]

  @doc """
  Verify a `ton_proof` payload.

  Accepts the request map produced by the TON Connect SDK:

      %{
        "address" => "0:..." | "-1:..." | user-friendly,
        "network" => "-239" | "-3" | other global id,
        "public_key" => optional 64-char hex,
        "proof" => %{
          "timestamp" => seconds (number or decimal string),
          "domain" => %{"lengthBytes" => int, "value" => string},
          "signature" => base64,
          "payload" => string,
          "state_init" => base64 BoC
        }
      }

  Returns `{:ok, raw_address}` or `{:error, reason}`.
  """
  def verify(%{"address" => address, "network" => network, "proof" => proof} = request)
      when is_binary(address) and is_binary(network) and is_map(proof) do
    if ton_proof_disabled?() do
      {:ok, address}
    else
      perform_verify(request, address, network, proof)
    end
  end

  def verify(_), do: {:error, :invalid_proof_format}

  defp perform_verify(request, address, network, proof) do
    with :ok <- verify_network(network),
         {:ok, %{workchain: workchain, hash: address_hash}} <- parse_address(address),
         {:ok, state_init_cell, code_cell, data_cell} <- parse_state_init(proof),
         :ok <- verify_contract_address(state_init_cell, workchain, address_hash),
         {:ok, public_key} <- resolve_public_key(code_cell, data_cell, address, network),
         :ok <- verify_sdk_public_key(public_key, request["public_key"]),
         :ok <- verify_domain(proof["domain"]),
         {:ok, timestamp} <- parse_timestamp(proof["timestamp"]),
         :ok <- verify_timestamp_window(timestamp),
         {:ok, signature} <- decode_signature(proof["signature"]),
         :ok <- verify_signature(proof, signature, public_key, workchain, address_hash, network) do
      {:ok, "#{workchain}:#{Base.encode16(address_hash, case: :lower)}"}
    end
  end

  defp ton_proof_disabled?, do: not Application.get_env(:blockchain_app, :ton_proof_enabled, true)

  defp verify_network(network) when network in @empty_domain_chains, do: :ok

  defp verify_network(network) when is_binary(network) do
    case Integer.parse(network) do
      {global_id, ""} when global_id in -2_147_483_648..2_147_483_647 -> :ok
      _ -> {:error, :unsupported_network}
    end
  end

  defp verify_network(_), do: {:error, :unsupported_network}

  # -- address / stateInit -------------------------------------------------

  defp parse_address(address) do
    with {:ok, raw} <- Address.normalize(address, format: :raw),
         [wc_str, hash_hex] <- String.split(raw, ":", parts: 2),
         {workchain, ""} <- Integer.parse(wc_str),
         true <- byte_size(Base.decode16!(hash_hex, case: :mixed)) == 32 do
      {:ok, %{workchain: workchain, hash: Base.decode16!(hash_hex, case: :mixed)}}
    else
      _ -> {:error, :invalid_address}
    end
  end

  # Parses `proof["state_init"]` (base64 BoC) into the stateInit root cell and
  # its code/data refs following the StateInit TL-B layout:
  #   split_depth:(Maybe (## 5)) special:(Maybe TickTock)
  #   code:(Maybe ^Cell) data:(Maybe ^Cell) library:(HashmapE 256 SimpleLib)
  defp parse_state_init(proof) do
    with {:ok, boc} <- fetch_state_init(proof),
         true <- is_binary(boc),
         {:ok, boc_bytes} <- safe_decode64(boc),
         {:ok, cells} when is_list(cells) and cells != [] <- safe_boc_parse(boc_bytes),
         state_init_cell <- hd(cells),
         {:ok, code_cell, data_cell} <- extract_code_data(state_init_cell) do
      {:ok, state_init_cell, code_cell, data_cell}
    else
      _ -> {:error, :invalid_state_init}
    end
  end

  defp fetch_state_init(%{"state_init" => si}) when is_binary(si) and si != "", do: {:ok, si}
  defp fetch_state_init(%{state_init: si}) when is_binary(si) and si != "", do: {:ok, si}
  defp fetch_state_init(_), do: {:error, :missing_state_init}

  defp safe_decode64(data) do
    case Base.decode64(data) do
      {:ok, bin} -> {:ok, bin}
      :error -> {:error, :invalid_base64}
    end
  end

  defp safe_boc_parse(boc) do
    {:ok, Ton.Boc.parse(boc)}
  rescue
    _ -> {:error, :boc_parse_failed}
  catch
    _, _ -> {:error, :boc_parse_failed}
  end

  # Returns refs in TL-B order: code then data (library, if present, is last).
  defp extract_code_data(%Ton.Cell{data: bits, refs: refs}) do
    with {code_ref_idx, data_ref_idx} <- state_init_refs(bits),
         true <- code_ref_idx != nil and data_ref_idx != nil,
         %Ton.Cell{} = code_cell <- Enum.at(refs, code_ref_idx),
         %Ton.Cell{} = data_cell <- Enum.at(refs, data_ref_idx) do
      {:ok, code_cell, data_cell}
    else
      _ -> {:error, :invalid_state_init}
    end
  end

  defp extract_code_data(_), do: {:error, :invalid_state_init}

  defp state_init_refs(bits) do
    pos = 0

    # split_depth: Maybe (## 5)
    pos = if bit(bits, pos), do: pos + 6, else: pos + 1
    # special: Maybe TickTock (## 2)
    pos = if bit(bits, pos), do: pos + 3, else: pos + 1
    # code: Maybe ^Cell
    code_present = bit(bits, pos)
    pos = pos + 1
    # data: Maybe ^Cell
    data_present = bit(bits, pos)
    pos = pos + 1
    # library: HashmapE 256 SimpleLib (maybe bit only matters for ref count)
    _library_present = bit(bits, pos)

    ref_idx = 0
    {code_idx, ref_idx} = if code_present, do: {ref_idx, ref_idx + 1}, else: {nil, ref_idx}
    {data_idx, _ref_idx} = if data_present, do: {ref_idx, ref_idx + 1}, else: {nil, ref_idx}

    {code_idx, data_idx}
  end

  defp bit(%Ton.Bitstring{cursor: cursor} = bits, pos) when pos >= 0 and pos < cursor,
    do: Ton.Bitstring.get_bit(bits, pos)

  defp bit(_, _), do: false

  defp verify_contract_address(state_init_cell, _workchain, address_hash) do
    state_init_hash = Ton.Cell.hash(state_init_cell)

    if state_init_hash == address_hash do
      :ok
    else
      {:error, :address_state_init_mismatch}
    end
  end

  # -- public key ----------------------------------------------------------

  defp resolve_public_key(code_cell, data_cell, address, network) do
    code_hash = code_cell |> Ton.Cell.hash() |> Base.encode16(case: :lower)

    cond do
      code_hash == @wallet_tg_code_hash ->
        get_wallet_tg_public_key(address, network)

      offset = Map.get(@wallet_pubkey_offsets, code_hash) ->
        extract_pubkey_from_data(data_cell, offset)

      true ->
        {:error, :unsupported_wallet}
    end
  end

  defp extract_pubkey_from_data(%Ton.Cell{data: bits}, offset_bits) do
    if offset_bits + 256 <= bits.cursor do
      pubkey =
        offset_bits..(offset_bits + 255)
        |> Enum.map(&bit(bits, &1))
        |> Enum.chunk_every(8)
        |> Enum.reduce(<<>>, fn chunk, acc ->
          byte = Enum.reduce(chunk, 0, fn b, a -> a * 2 + if(b, do: 1, else: 0) end)
          acc <> <<byte>>
        end)

      if byte_size(pubkey) == 32, do: {:ok, pubkey}, else: {:error, :invalid_public_key}
    else
      {:error, :data_too_short}
    end
  end

  defp get_wallet_tg_public_key(address, network) do
    ton_network = if network == "-3", do: %{testnet: true}, else: nil

    with {:ok, account} <- TonClient.get_account_info(address, ton_network),
         true <- get_in(account, ["status"]) == "active" || get_in(account, [:status]) == "active",
         {:ok, key_data} <- TonClient.get_account_public_key(address, ton_network),
         public_key when is_binary(public_key) <- extract_public_key_hex(key_data),
         true <- byte_size(public_key) == 32 do
      {:ok, public_key}
    else
      _ -> {:error, :wallet_tg_key_unavailable}
    end
  end

  defp extract_public_key_hex(%{"public_key" => hex}) when is_binary(hex) do
    hex = String.replace_prefix(hex, "0x", "")

    case Base.decode16(hex, case: :mixed) do
      {:ok, key} -> {:ok, key}
      :error -> nil
    end
  end

  defp extract_public_key_hex(_), do: nil

  defp verify_sdk_public_key(_public_key, nil), do: :ok
  defp verify_sdk_public_key(_public_key, ""), do: :ok

  defp verify_sdk_public_key(public_key, sdk_hex) when is_binary(sdk_hex) do
    if String.match?(sdk_hex, ~r/\A[0-9a-fA-F]{64}\z/) do
      if Base.decode16!(sdk_hex, case: :mixed) == public_key do
        :ok
      else
        {:error, :public_key_mismatch}
      end
    else
      {:error, :invalid_public_key}
    end
  end

  defp verify_sdk_public_key(_, _), do: {:error, :invalid_public_key}

  # -- domain / timestamp -----------------------------------------------

  defp verify_domain(%{"value" => value, "lengthBytes" => length_bytes})
       when is_binary(value) and is_integer(length_bytes) do
    expected = Application.get_env(:blockchain_app, :ton_proof_domain, "localhost")

    cond do
      value != expected -> {:error, :domain_mismatch}
      length_bytes != byte_size(value) -> {:error, :invalid_domain_length}
      true -> :ok
    end
  end

  defp verify_domain(_), do: {:error, :invalid_domain}

  defp parse_timestamp(ts) when is_integer(ts) and ts >= 0, do: {:ok, ts}

  defp parse_timestamp(ts) when is_binary(ts) do
    case Integer.parse(ts) do
      {int, ""} when int >= 0 -> {:ok, int}
      _ -> {:error, :invalid_timestamp}
    end
  end

  defp parse_timestamp(ts) when is_float(ts), do: parse_timestamp(trunc(ts))
  defp parse_timestamp(_), do: {:error, :invalid_timestamp}

  defp verify_timestamp_window(timestamp) do
    max_age = Application.get_env(:blockchain_app, :ton_proof_max_age, 600)
    now = System.system_time(:second)

    if abs(now - timestamp) <= max_age do
      :ok
    else
      {:error, :timestamp_out_of_window}
    end
  end

  # -- signature -----------------------------------------------------------

  defp decode_signature(sig) when is_binary(sig) do
    case Base.decode64(sig) do
      {:ok, bytes} -> {:ok, bytes}
      :error -> {:error, :invalid_signature}
    end
  end

  defp decode_signature(_), do: {:error, :invalid_signature}

  defp verify_signature(proof, signature, public_key, workchain, address_hash, network) do
    payload = Map.get(proof, "payload") || Map.get(proof, :payload)
    domain = Map.get(proof, "domain") || Map.get(proof, :domain)
    timestamp = Map.get(proof, "timestamp") || Map.get(proof, :timestamp)

    with true <- is_binary(payload) and is_map(domain) and not is_nil(timestamp),
         {:ok, timestamp} <- parse_timestamp(timestamp),
         {:ok, length_bytes} <- domain_length(domain),
         {:ok, data_to_verify} <-
           signed_data(
             proof,
             payload,
             domain,
             timestamp,
             workchain,
             address_hash,
             length_bytes,
             network
           ) do
      case :crypto.verify(:eddsa, :none, data_to_verify, signature, [public_key, :ed25519]) do
        true -> :ok
        false -> {:error, :invalid_signature}
      end
    else
      _ -> {:error, :invalid_proof_fields}
    end
  end

  defp domain_length(%{"lengthBytes" => n}) when is_integer(n), do: {:ok, n}
  defp domain_length(%{lengthBytes: n}) when is_integer(n), do: {:ok, n}
  defp domain_length(_), do: {:error, :invalid_domain}

  # message = utf8("ton-proof-item-v2/") ++ Address ++ AppDomain ++ Timestamp ++ Payload
  # digest   = sha256(0xffff ++ utf8("ton-connect") ++ sha256(message))
  # data     = domain_prefix <> digest   (prefix only for L2 networks)
  defp signed_data(
         _proof,
         payload,
         domain,
         timestamp,
         workchain,
         address_hash,
         length_bytes,
         network
       ) do
    domain_value = Map.get(domain, "value") || Map.get(domain, :value)

    with true <- is_binary(domain_value),
         domain_bytes <- domain_value,
         true <- byte_size(domain_bytes) == length_bytes,
         {:ok, domain_prefix} <- signature_domain_prefix(network) do
      message =
        @ton_proof_prefix <>
          <<workchain::32-signed-big>> <>
          address_hash <>
          <<length_bytes::32-little-unsigned>> <>
          domain_bytes <>
          <<timestamp::64-little-unsigned>> <>
          payload

      msg_hash = :crypto.hash(:sha256, message)

      full_msg = <<0xFF, 0xFF>> <> @ton_connect_prefix <> msg_hash
      digest = :crypto.hash(:sha256, full_msg)

      {:ok, domain_prefix <> digest}
    else
      _ -> {:error, :invalid_domain}
    end
  end

  # Empty signature domain for mainnet/testnet; L2 global id otherwise.
  defp signature_domain_prefix(network) when network in @empty_domain_chains, do: {:ok, <<>>}

  defp signature_domain_prefix(network) when is_binary(network) do
    case Integer.parse(network) do
      {global_id, ""} ->
        prefix =
          <<1_907_576_545::32-signed-little, global_id::32-signed-little>>
          |> then(&:crypto.hash(:sha256, &1))

        {:ok, prefix}

      _ ->
        {:error, :unsupported_network}
    end
  end
end
