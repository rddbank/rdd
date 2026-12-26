defmodule BlockchainApp.Auth.TonProofTest do
  use ExUnit.Case, async: true

  alias BlockchainApp.Auth.TonProof
  alias BlockchainApp.TonProofFixtures

  describe "verify/1" do
    test "accepts a valid ton_proof signed by a WalletContractV4R2 wallet" do
      request = TonProofFixtures.signed_proof(payload: "test-payload-123")

      assert {:ok, raw_address} = TonProof.verify(request)
      assert raw_address == TonProofFixtures.address()
    end

    test "accepts timestamp as a decimal string" do
      request = TonProofFixtures.signed_proof()

      request =
        put_in(request, ["proof", "timestamp"], Integer.to_string(request["proof"]["timestamp"]))

      # timestamp string must still verify: rebuild signature is not needed
      # because the wire value is normalized before hashing — but the signed
      # message used the integer; both normalize to the same value.
      assert {:ok, _} = TonProof.verify(request)
    end

    test "rejects a proof with a tampered payload" do
      request = TonProofFixtures.signed_proof(tamper: :payload)
      assert {:error, :invalid_signature} = TonProof.verify(request)
    end

    test "rejects a proof with a tampered domain" do
      request = TonProofFixtures.signed_proof(tamper: :domain)
      assert {:error, :domain_mismatch} = TonProof.verify(request)
    end

    test "rejects a proof with an expired timestamp" do
      old = System.system_time(:second) - 3600
      request = TonProofFixtures.signed_proof(timestamp: old)

      assert {:error, :timestamp_out_of_window} = TonProof.verify(request)
    end

    test "rejects a proof with a future timestamp outside the window" do
      future = System.system_time(:second) + 3600
      request = TonProofFixtures.signed_proof(timestamp: future)

      assert {:error, :timestamp_out_of_window} = TonProof.verify(request)
    end

    test "rejects a proof with a tampered address" do
      request = TonProofFixtures.signed_proof(tamper: :address)
      assert {:error, _reason} = TonProof.verify(request)
    end

    test "rejects a proof with a tampered state_init" do
      request = TonProofFixtures.signed_proof(tamper: :state_init)
      assert {:error, :invalid_state_init} = TonProof.verify(request)
    end

    test "rejects a proof with an invalid signature" do
      request = TonProofFixtures.signed_proof(tamper: :signature)
      assert {:error, :invalid_signature} = TonProof.verify(request)
    end

    test "rejects a proof signed by a different key" do
      other_seed = :crypto.strong_rand_bytes(32)
      request = TonProofFixtures.signed_proof(sign_key: other_seed)

      # different key => different signature; also SDK public_key mismatch may hit first
      assert {:error, reason} = TonProof.verify(request)
      assert reason in [:invalid_signature, :public_key_mismatch]
    end

    test "rejects when SDK public_key does not match the resolved key" do
      request = TonProofFixtures.signed_proof()
      request = put_in(request, ["public_key"], String.duplicate("ab", 32))

      assert {:error, :public_key_mismatch} = TonProof.verify(request)
    end

    test "accepts a missing SDK public_key" do
      request = TonProofFixtures.signed_proof()
      request = Map.delete(request, "public_key")

      assert {:ok, _} = TonProof.verify(request)
    end

    test "rejects a domain length mismatch" do
      request = TonProofFixtures.signed_proof()
      request = put_in(request, ["proof", "domain", "lengthBytes"], 999)

      # signature was computed with the real lengthBytes, so it fails
      assert {:error, reason} = TonProof.verify(request)
      assert reason in [:invalid_domain_length, :invalid_signature]
    end

    test "rejects malformed requests" do
      assert {:error, :invalid_proof_format} = TonProof.verify(%{})
      assert {:error, :invalid_proof_format} = TonProof.verify("nope")
      assert {:error, :invalid_proof_format} = TonProof.verify(%{"address" => "x"})
    end

    test "rejects unsupported networks" do
      request = TonProofFixtures.signed_proof(network: "not-a-number")
      assert {:error, :unsupported_network} = TonProof.verify(request)
    end

    test "verifies L2 network proofs with the l2 signature domain" do
      request =
        TonProofFixtures.signed_proof(network: "-333", signature_domain: {:l2, -333})

      assert {:ok, _} = TonProof.verify(request)
    end

    test "rejects an l2-signed proof presented as mainnet" do
      request =
        TonProofFixtures.signed_proof(network: "-239", signature_domain: {:l2, -239})

      assert {:error, :invalid_signature} = TonProof.verify(request)
    end
  end
end
