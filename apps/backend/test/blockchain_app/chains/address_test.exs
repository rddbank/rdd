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
      assert {:error, {:unsupported_network, "Ethereum"}} =
               Address.normalize(@raw_address, "Ethereum")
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

  describe "validate_supported/1" do
    test "accepts valid TON addresses" do
      assert {:ok, @raw_address} = Address.validate_supported(@raw_address)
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
    end
  end
end
