defmodule BlockchainApp.Crypto.Signature do
  @spec verify?(binary(), binary(), binary()) :: boolean()
  def verify?(secret, body, signature)
      when is_binary(secret) and is_binary(body) and is_binary(signature) do
    expected =
      :crypto.mac(:hmac, :sha256, secret, body)
      |> Base.encode16(case: :lower)

    Plug.Crypto.secure_compare(expected, signature)
  end

  def verify?(_, _, _), do: false
end
