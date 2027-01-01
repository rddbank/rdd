defmodule BlockchainApp.McpTokens do
  @moduledoc """
  Bearer tokens for MCP clients.

  Tokens are generated separately from wallet sessions so an MCP integration
  can be revoked without touching dashboard logins. Only the SHA-256 hash is
  stored; the plaintext token is returned once at creation.
  """

  import Ecto.Query

  alias BlockchainApp.McpTokens.Token
  alias BlockchainApp.Repo

  @token_prefix "rdmcp_"

  def token_prefix, do: @token_prefix

  @doc """
  Creates a token for `wallet_address`. Returns `{:ok, %{token: %Token{}, secret: raw}}`
  where `secret` is the plaintext bearer token (shown only once).
  """
  def generate_token(wallet_address, label \\ nil) do
    secret = @token_prefix <> Base.url_encode64(:crypto.strong_rand_bytes(32), padding: false)

    attrs = %{
      token_hash: hash_token(secret),
      wallet_address: wallet_address,
      label: label
    }

    case Repo.insert(Token.changeset(%Token{}, attrs)) do
      {:ok, token} -> {:ok, %{token: token, secret: secret}}
      {:error, changeset} -> {:error, changeset}
    end
  end

  def list_tokens do
    Repo.all(from(t in Token, order_by: [desc: t.inserted_at, desc: t.id]))
  end

  def revoke_token(id) do
    case Repo.get(Token, id) do
      nil -> {:error, :not_found}
      %Token{} = token -> Repo.update(Ecto.Changeset.change(token, is_active: false))
    end
  end

  @doc "Resolves an active token's wallet address, or `:error`."
  def verify_token(raw) when is_binary(raw) do
    case Repo.get_by(Token, token_hash: hash_token(raw), is_active: true) do
      %Token{wallet_address: wallet} -> {:ok, wallet}
      nil -> :error
    end
  end

  def verify_token(_), do: :error

  defp hash_token(raw), do: :crypto.hash(:sha256, raw)
end
