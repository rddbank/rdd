defmodule BlockchainApp.Ton.WalletStateInitTest do
  use ExUnit.Case, async: true

  alias BlockchainApp.Ton.WalletStateInit

  defp assert_tuple_result(result) do
    assert match?({:ok, _}, result) or match?({:error, _}, result)
  end

  describe "extract_public_key/1" do
    test "rejects non-binary input" do
      assert {:error, :invalid_state_init_format} = WalletStateInit.extract_public_key(nil)
      assert {:error, :invalid_state_init_format} = WalletStateInit.extract_public_key(123)
      assert {:error, :invalid_state_init_format} = WalletStateInit.extract_public_key(%{})
    end

    test "handles a base64-encoded blob without raising" do
      blob = Base.encode64(:crypto.strong_rand_bytes(200))
      assert_tuple_result(WalletStateInit.extract_public_key(blob))
    end

    test "handles empty string" do
      assert_tuple_result(WalletStateInit.extract_public_key(""))
    end

    test "handles valid base64 of empty binary" do
      assert_tuple_result(WalletStateInit.extract_public_key(Base.encode64("")))
    end
  end
end
