defmodule BlockchainApp.Auth do
  @moduledoc """
  Authentication context for TON Connect `ton_proof` login challenges.

  Proof payloads are single-use, unpredictable values issued by the backend.
  The wallet signs the payload during connection; the backend consumes it
  atomically on verification so it cannot be replayed.
  """

  import Ecto.Query, only: [from: 2]
  require Logger

  alias BlockchainApp.Auth.TonProofChallenge
  alias BlockchainApp.Repo

  # 10 minutes
  @proof_payload_ttl_seconds 600
  # 32 bytes of entropy, hex-encoded (64 chars, within the 128-byte SDK limit)
  @proof_payload_bytes 32

  @doc """
  Issue a new single-use ton_proof payload.

  Returns `{:ok, payload, expires_at}`.
  """
  def generate_proof_payload do
    payload = :crypto.strong_rand_bytes(@proof_payload_bytes) |> Base.encode16(case: :lower)

    expires_at =
      DateTime.add(
        DateTime.utc_now() |> DateTime.truncate(:second),
        @proof_payload_ttl_seconds,
        :second
      )

    %TonProofChallenge{payload: payload, expires_at: expires_at}
    |> TonProofChallenge.changeset(%{})
    |> Repo.insert()
    |> case do
      {:ok, challenge} -> {:ok, challenge.payload, challenge.expires_at}
      {:error, changeset} -> {:error, changeset}
    end
  end

  @doc """
  Atomically consume a proof payload.

  Returns `:ok` only when the payload exists, is unexpired and has not been
  consumed before. The conditional update makes the check-and-set atomic, so
  concurrent requests cannot reuse the same payload.
  """
  def consume_proof_payload(payload) when is_binary(payload) do
    now = DateTime.utc_now() |> DateTime.truncate(:second)

    query =
      from(c in TonProofChallenge,
        where:
          c.payload == ^payload and is_nil(c.consumed_at) and
            c.expires_at > ^now
      )

    case Repo.update_all(query, set: [consumed_at: now]) do
      {1, _} -> :ok
      {0, _} -> {:error, :payload_expired_or_used}
    end
  end

  def consume_proof_payload(_), do: {:error, :invalid_payload}

  @doc """
  Delete expired or consumed challenges. Safe to run periodically.
  """
  def cleanup_proof_challenges do
    now = DateTime.utc_now() |> DateTime.truncate(:second)

    query =
      from(c in TonProofChallenge,
        where: c.expires_at < ^now or (not is_nil(c.consumed_at) and c.consumed_at < ^now)
      )

    case Repo.delete_all(query) do
      {count, _} ->
        Logger.info("Cleaned up #{count} ton_proof challenges")
        {:ok, count}

      error ->
        Logger.error("Failed to cleanup ton_proof challenges: #{inspect(error)}")
        {:error, "cleanup_failed"}
    end
  end
end
