defmodule BlockchainApp.Chains.AddressTest do
  use ExUnit.Case, async: true

  alias BlockchainApp.Chains.Address
  alias BlockchainApp.Networks.Network

  @raw_address "0:#{String.duplicate("ab", 32)}"
  @other_raw "0:#{String.duplicate("cd", 32)}"

  describe "normalize/2 with network name" do
    test "normalizes TON addresses to user-friendly" do
      assert {:ok, friendly} = Address.normalize(@raw_address, "TON")
      assert friendly != @raw_address
      # normalization is idempotent
      assert {:ok, ^friendly} = Address.normalize(friendly, "ton")
    end

    test "matches network name case-insensitively" do
      assert {:ok, _} = Address.normalize(@raw_address, "  ToN  ")
    end

    test "rejects empty address" do
      assert {:error, :empty_address} = Address.normalize("", "TON")
      assert {:error, :empty_address} = Address.normalize("   ", "TON")
      assert {:error, :empty_address} = Address.normalize(nil, "TON")
    end

    test "rejects unsupported network" do
      assert {:error, {:unsupported_network, "Dogecoin"}} =
               Address.normalize(@raw_address, "Dogecoin")
    end

    test "rejects non-binary network name" do
      assert {:error, {:unsupported_network, nil}} = Address.normalize(@raw_address, nil)
      assert {:error, {:unsupported_network, nil}} = Address.normalize(@raw_address, 42)
    end
  end

  describe "normalize/2 with Network struct" do
    test "uses network name and testnet flag" do
      network = %Network{name: "TON", testnet: true}
      assert {:ok, friendly} = Address.normalize(@raw_address, network)
      assert {:ok, ^friendly} = Address.normalize(friendly, network)
    end
  end

  describe "normalize/2 per-chain validators" do
    test "ethereum accepts 0x-prefixed 20-byte hex and lowercases" do
      assert {:ok, "0xd8da6bf26964af9d7eed9e03e53415d37aa96045"} =
               Address.normalize("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", "Ethereum")

      assert {:error, :invalid_ethereum_address} =
               Address.normalize("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA9604", "Ethereum")

      assert {:error, :invalid_ethereum_address} =
               Address.normalize("d8dA6BF26964aF9D7eEd9e03E53415D37aA96045", "Ethereum")
    end

    test "tron accepts base58check T-addresses" do
      assert {:ok, "TNPeeaaFB7K9cmo4uQpcU32zGK8G1NYqeL"} =
               Address.normalize("TNPeeaaFB7K9cmo4uQpcU32zGK8G1NYqeL", "Tron")

      assert {:error, :invalid_tron_address} =
               Address.normalize("TNPeeaaFB7K9cmo4uQpcU32zGK8G1NYqeM", "Tron")
    end

    test "solana accepts base58 32-byte addresses" do
      assert {:ok, "So11111111111111111111111111111111111111112"} =
               Address.normalize("So11111111111111111111111111111111111111112", "Solana")

      assert {:error, :invalid_solana_address} =
               Address.normalize("not a solana address!!", "Solana")
    end

    test "bitcoin accepts legacy base58check and segwit bech32" do
      assert {:ok, "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"} =
               Address.normalize("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", "Bitcoin")

      assert {:ok, "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4"} =
               Address.normalize("BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4", "Bitcoin")

      assert {:ok, "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0"} =
               Address.normalize(
                 "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0",
                 "Bitcoin"
               )

      assert {:error, :invalid_bitcoin_address} =
               Address.normalize("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNb", "Bitcoin")

      assert {:error, :invalid_bitcoin_address} =
               Address.normalize("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5", "Bitcoin")
    end

    test "cross-chain formats are rejected on the wrong network" do
      assert {:error, :invalid_bitcoin_address} =
               Address.normalize("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", "Bitcoin")

      assert {:error, :invalid_ethereum_address} =
               Address.normalize("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", "Ethereum")
    end
  end

  describe "validate_supported/1" do
    test "accepts valid TON addresses" do
      assert {:ok, @raw_address} = Address.validate_supported(@raw_address)
    end

    test "accepts addresses of every supported chain" do
      assert {:ok, "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"} =
               Address.validate_supported("0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045")

      assert {:ok, "TNPeeaaFB7K9cmo4uQpcU32zGK8G1NYqeL"} =
               Address.validate_supported("TNPeeaaFB7K9cmo4uQpcU32zGK8G1NYqeL")

      assert {:ok, "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4"} =
               Address.validate_supported("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4")
    end

    test "rejects invalid addresses" do
      assert {:error, :invalid_supported_blockchain_address} =
               Address.validate_supported("garbage")

      assert {:error, :empty_address} = Address.validate_supported("")
    end
  end

  describe "equal?/3" do
    test "compares equal addresses" do
      {:ok, friendly} = Address.normalize(@raw_address, "TON")
      assert {:ok, true} = Address.equal?(@raw_address, friendly, "TON")
    end

    test "detects different addresses" do
      assert {:ok, false} = Address.equal?(@raw_address, @other_raw, "TON")
    end

    test "compares EVM addresses case-insensitively" do
      assert {:ok, true} =
               Address.equal?(
                 "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
                 "0xD8DA6BF26964AF9D7EED9E03E53415D37AA96045",
                 "Ethereum"
               )
    end

    test "propagates normalization errors" do
      assert {:error, :empty_address} = Address.equal?("", @raw_address, "TON")

      assert {:error, {:unsupported_network, "X"}} =
               Address.equal?(@raw_address, @raw_address, "X")
    end
  end

  describe "error_message/1" do
    test "covers known and unknown reasons" do
      assert Address.error_message(:empty_address) == "address is empty"

      assert Address.error_message({:unsupported_network, "Bitcoin"}) =~
               "not supported"

      assert Address.error_message(:invalid_friendly_checksum) =~ "checksum"
      assert Address.error_message(:invalid_solana_address) =~ "Solana"
      assert Address.error_message(:invalid_bitcoin_address) =~ "Bitcoin"
    end
  end
end
