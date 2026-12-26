defmodule BlockchainApp.TonProofFixtures do
  @moduledoc """
  Builds real `ton_proof` payloads for tests.

  Uses a fixed WalletContractV4R2 (workchain 0) stateInit, so the public key is
  extracted from the data cell at bit offset 64 by the module under test.
  """

  # Fixed ed25519 seed -> deterministic wallet keypair.
  @seed_hex "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff"

  @public_key_hex "3ccd241cffc9b3618044b97d036d8614593d8b017c340f1dee8773385517654b"
  @address "0:d4bc9c851b9312c0749012218a4d123b20bfada65d8b182f789571cd4a48bd11"

  @state_init_b64 "te6cckECFgEAAwQAAgE0ARUBFP8A9KQT9LzyyAsCAgEgAxACAUgEBwLm0AHQ0wMhcbCSXwTgItdJwSCSXwTgAtMfIYIQcGx1Z70ighBkc3RyvbCSXwXgA/pAMCD6RAHIygfL/8nQ7UTQgQFA1yH0BDBcgQEI9ApvoTGzkl8H4AXTP8glghBwbHVnupI4MOMNA4IQZHN0crqSXwbjDQUGAHgB+gD0BDD4J28iMFAKoSG+8uBQghBwbHVngx6xcIAYUATLBSbPFlj6Ahn0AMtpF8sfUmDLPyDJgED7AAYAilAEgQEI9Fkw7UTQgQFA1yDIAc8W9ADJ7VQBcrCOI4IQZHN0coMesXCAGFAFywVQA88WI/oCE8tqyx/LP8mAQPsAkl8D4gIBIAgPAgEgCQ4CAVgKCwA9sp37UTQgQFA1yH0BDACyMoHy//J0AGBAQj0Cm+hMYAIBIAwNABmtznaiaEAga5Drhf/AABmvHfaiaEAQa5DrhY/AABG4yX7UTQ1wsfgAWb0kK29qJoQICga5D6AhhHDUCAhHpJN9KZEM5pA+n/mDeBKAG3gQFImHFZ8xhAT48oMI1xgg0x/TH9MfAvgju/Jk7UTQ0x/TH9P/9ATRUUO68qFRUbryogX5AVQQZPkQ8qP4ACSkyMsfUkDLH1Iwy/9SEPQAye1U+A8B0wchwACfbFGTINdKltMH1AL7AOgw4CHAAeMAIcAC4wABwAORMOMNA6TIyx8Syx/L/xESExQAbtIH+gDU1CL5AAXIygcVy//J0Hd0gBjIywXLAiLPFlAF+gIUy2sSzMzJc/sAyEAUgQEI9FHypwIAcIEBCNcY+gDTP8hUIEeBAQj0UfKnghBub3RlcHSAGMjLBcsCUAbPFlAE+gIUy2oSyx/LP8lz+wACAGyBAQjXGPoA0z8wUiSBAQj0WfKnghBkc3RycHSAGMjLBcsCUAXPFlAD+gITy2rLHxLLP8lz+wAACvQAye1UAFEAAAAAKamjFzzNJBz/ybNhgES5fQNthhRZPYsBfDQPHe6HczhVF2VLQPgxYH8="

  def seed, do: Base.decode16!(@seed_hex, case: :mixed)
  def public_key, do: Base.decode16!(@public_key_hex, case: :mixed)
  def public_key_hex, do: @public_key_hex
  def address, do: @address
  def state_init, do: @state_init_b64

  @doc """
  Build a signed ton_proof request map.

  Options: `:payload`, `:timestamp`, `:domain`, `:network`, `:signature_domain`
  (empty | {:l2, global_id}), `:sign_key` (ed25519 seed override),
  `:tamper` (:payload | :domain | :timestamp | :address | :state_init | :signature).
  """
  def signed_proof(opts \\ []) do
    payload =
      Keyword.get(opts, :payload, Base.encode16(:crypto.strong_rand_bytes(32), case: :lower))

    timestamp = Keyword.get(opts, :timestamp, System.system_time(:second))

    domain =
      Keyword.get(
        opts,
        :domain,
        Application.get_env(:blockchain_app, :ton_proof_domain, "localhost")
      )

    domain_value = domain_value(domain)
    network = Keyword.get(opts, :network, "-239")

    proof = %{
      "timestamp" => timestamp,
      "domain" => domain_value,
      "payload" => payload,
      "signature" => "",
      "state_init" => @state_init_b64
    }

    signature =
      proof
      |> signature_input(
        timestamp,
        domain_value,
        payload,
        network,
        Keyword.get(opts, :signature_domain)
      )
      |> sign(Keyword.get(opts, :sign_key, seed()))

    proof = %{proof | "signature" => Base.encode64(signature)}

    request = %{
      "address" => @address,
      "network" => network,
      "public_key" => @public_key_hex,
      "proof" => proof
    }

    apply_tamper(request, Keyword.get(opts, :tamper))
  end

  defp domain_value(domain) when is_binary(domain) do
    %{"lengthBytes" => byte_size(domain), "value" => domain}
  end

  defp domain_value(%{"value" => value, "lengthBytes" => len}),
    do: %{"lengthBytes" => len, "value" => value}

  defp signature_input(_proof, timestamp, domain, payload, network, signature_domain) do
    address_hash = proof_address_hash()
    domain_bytes = domain["value"]
    length_bytes = domain["lengthBytes"]

    message =
      "ton-proof-item-v2/" <>
        <<0::32-signed-big>> <>
        address_hash <>
        <<length_bytes::32-little-unsigned>> <>
        domain_bytes <>
        <<timestamp::64-little-unsigned>> <>
        payload

    msg_hash = :crypto.hash(:sha256, message)
    digest = :crypto.hash(:sha256, <<0xFF, 0xFF>> <> "ton-connect" <> msg_hash)

    case signature_domain || default_signature_domain(network) do
      :empty -> digest
      {:l2, global_id} -> l2_prefix(global_id) <> digest
    end
  end

  defp default_signature_domain(network) when network in ["-239", "-3"], do: :empty

  defp default_signature_domain(network) do
    case Integer.parse(to_string(network)) do
      {id, ""} -> {:l2, id}
      _ -> :empty
    end
  end

  defp l2_prefix(global_id) do
    :crypto.hash(:sha256, <<1_907_576_545::32-signed-little, global_id::32-signed-little>>)
  end

  defp sign(data, private_key) do
    :crypto.sign(:eddsa, :none, data, [private_key, :ed25519])
  end

  defp proof_address_hash do
    [_wc, hash_hex] = String.split(@address, ":")
    Base.decode16!(hash_hex, case: :mixed)
  end

  defp apply_tamper(request, nil), do: request

  defp apply_tamper(request, :payload) do
    put_in(request, ["proof", "payload"], "tampered-payload")
  end

  defp apply_tamper(request, :domain) do
    put_in(request, ["proof", "domain", "value"], "evil.com")
  end

  defp apply_tamper(request, :timestamp) do
    put_in(request, ["proof", "timestamp"], 1)
  end

  defp apply_tamper(request, :address) do
    put_in(request, ["address"], "0:#{String.duplicate("00", 32)}")
  end

  defp apply_tamper(request, :state_init) do
    put_in(request, ["proof", "state_init"], "AAAA")
  end

  defp apply_tamper(request, :signature) do
    put_in(request, ["proof", "signature"], Base.encode64(:crypto.strong_rand_bytes(64)))
  end
end
