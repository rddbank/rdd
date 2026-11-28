defmodule BlockchainApp.Ton.AddressTest do
  use ExUnit.Case, async: true

  import Bitwise

  alias BlockchainApp.Ton.Address

  @raw_address "0:#{String.duplicate("ab", 32)}"
  @raw_address_upcase "0:#{String.duplicate("AB", 32)}"
  @negative_workchain "-1:#{String.duplicate("ab", 32)}"

  describe "parse/1" do
    test "parses a raw address" do
      assert {:ok, parsed} = Address.parse(@raw_address)
      assert parsed.format == :raw
      assert parsed.raw == @raw_address
      assert parsed.workchain_id == 0
      assert parsed.account_id == String.duplicate("ab", 32)
    end

    test "normalizes workchain and account id in raw form" do
      assert {:ok, parsed} = Address.parse(@raw_address_upcase)
      assert parsed.raw == @raw_address
    end

    test "parses negative workchain" do
      assert {:ok, parsed} = Address.parse(@negative_workchain)
      assert parsed.workchain_id == -1
    end

    test "rejects empty address" do
      assert {:error, :empty_address} = Address.parse("")
      assert {:error, :empty_address} = Address.parse("   ")
    end

    test "rejects non-binary input" do
      assert {:error, :invalid_address} = Address.parse(nil)
      assert {:error, :invalid_address} = Address.parse(123)
    end

    test "rejects malformed raw address" do
      assert {:error, :invalid_address} = Address.parse("0:xyz")
      assert {:error, :invalid_friendly_length} = Address.parse("not-an-address")
    end

    test "rejects workchain out of range" do
      assert {:error, :invalid_workchain} =
               Address.parse("999:#{String.duplicate("ab", 32)}")
    end

    test "rejects friendly address with wrong length" do
      assert {:error, :invalid_friendly_length} = Address.parse("short")
    end

    test "rejects friendly address with invalid encoding" do
      assert {:error, :invalid_friendly_encoding} =
               Address.parse(String.duplicate("!", 48))
    end
  end

  describe "normalize/2" do
    test "returns raw format by default" do
      assert {:ok, @raw_address} = Address.normalize(@raw_address)
    end

    test "returns user-friendly format" do
      assert {:ok, friendly} = Address.normalize(@raw_address, format: :user_friendly)
      assert friendly != @raw_address
      assert friendly =~ ~r/^[A-Za-z0-9_-]{48}$/
      assert {:ok, @raw_address} = Address.normalize(friendly, format: :raw)
    end

    test "round-trips user-friendly addresses" do
      assert {:ok, friendly} = Address.normalize(@raw_address, format: :user_friendly)
      assert {:ok, ^friendly} = Address.normalize(friendly, format: :user_friendly)
    end

    test "rejects testnet-only friendly address on mainnet" do
      # Build a testnet-only friendly address from raw via bounceable+testnet flags
      {:ok, friendly} = Address.normalize(@raw_address, format: :user_friendly)

      # Flip the testnet flag bit inside the decoded payload and fix checksum
      assert {:ok, decoded} = decode_friendly(friendly)
      <<flags, rest::binary>> = decoded
      <<payload_rest::binary-size(33), _checksum::binary-size(2)>> = rest
      testnet_flags = flags ||| 0x80
      payload = <<testnet_flags, payload_rest::binary>>
      new_checksum = crc16(payload)
      testnet_friendly = Base.url_encode64(payload <> new_checksum, padding: false)

      assert {:error, :testnet_only_address_not_allowed} =
               Address.normalize(testnet_friendly, testnet: false)

      assert {:ok, _} = Address.normalize(testnet_friendly, testnet: true)
    end

    test "rejects unsupported output format" do
      assert {:error, :unsupported_output_format} =
               Address.normalize(@raw_address, format: :bogus)
    end

    test "propagates parse errors" do
      assert {:error, :empty_address} = Address.normalize("")
    end
  end

  describe "valid?/2" do
    test "returns true for valid addresses" do
      assert Address.valid?(@raw_address)
      assert Address.valid?(@negative_workchain)
    end

    test "returns false for invalid addresses" do
      refute Address.valid?("not-an-address")
      refute Address.valid?("")
      refute Address.valid?(nil)
    end
  end

  describe "equal?/2" do
    test "compares addresses across formats" do
      {:ok, friendly} = Address.normalize(@raw_address, format: :user_friendly)
      assert Address.equal?(@raw_address, friendly)
      assert Address.equal?(@raw_address_upcase, @raw_address)
    end

    test "returns false for different addresses" do
      refute Address.equal?(@raw_address, @negative_workchain)
    end

    test "returns false when either side is invalid" do
      refute Address.equal?(@raw_address, "garbage")
    end
  end

  describe "error_message/1" do
    test "returns human readable messages" do
      assert Address.error_message(:empty_address) == "address is empty"
      assert Address.error_message(:invalid_workchain) =~ "workchain"
      assert Address.error_message(:invalid_friendly_checksum) =~ "checksum"
      assert Address.error_message(:testnet_only_address_not_allowed) =~ "testnet"
      assert Address.error_message(:unknown_reason) == "unknown reason"
    end
  end

  defp decode_friendly(address) do
    {:ok, decoded} = Base.url_decode64(address, padding: false)
    {:ok, decoded}
  end

  defp crc16(data) do
    crc =
      data
      |> :binary.bin_to_list()
      |> Enum.reduce(0x0000, fn byte, acc ->
        acc = Bitwise.bxor(acc, byte <<< 8)

        Enum.reduce(1..8, acc, fn _, inner ->
          if (inner &&& 0x8000) != 0 do
            Bitwise.bxor(inner <<< 1 &&& 0xFFFF, 0x1021)
          else
            inner <<< 1 &&& 0xFFFF
          end
        end)
      end)

    <<crc::16-big>>
  end
end
