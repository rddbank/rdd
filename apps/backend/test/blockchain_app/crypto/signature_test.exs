defmodule BlockchainApp.Crypto.SignatureTest do
  use ExUnit.Case, async: true

  alias BlockchainApp.Crypto.Signature

  @secret "test-secret-key-0123456789abcdef"
  @body ~s({"amount":"10.5","project_uid":"abc"})

  defp sign(body, secret \\ @secret) do
    :crypto.mac(:hmac, :sha256, secret, body) |> Base.encode16(case: :lower)
  end

  test "verify?/3 returns true for a valid signature" do
    assert Signature.verify?(@secret, @body, sign(@body))
  end

  test "verify?/3 returns false for a tampered body" do
    refute Signature.verify?(@secret, @body <> " ", sign(@body))
  end

  test "verify?/3 returns false for a wrong secret" do
    refute Signature.verify?("other-secret", @body, sign(@body))
  end

  test "verify?/3 returns false for malformed signature" do
    refute Signature.verify?(@secret, @body, "not-a-signature")
    refute Signature.verify?(@secret, @body, "")
  end

  test "verify?/3 returns false for non-binary args" do
    refute Signature.verify?(nil, @body, sign(@body))
    refute Signature.verify?(@secret, nil, sign(@body))
    refute Signature.verify?(@secret, @body, nil)
    refute Signature.verify?(123, @body, sign(@body))
  end

  test "signature comparison is case sensitive" do
    refute Signature.verify?(@secret, @body, String.upcase(sign(@body)))
  end
end
