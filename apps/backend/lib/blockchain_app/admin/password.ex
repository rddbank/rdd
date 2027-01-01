defmodule BlockchainApp.Admin.Password do
  @moduledoc """
  Single admin password for local deployments where `ton_proof` is disabled.

  The hash is a PBKDF2-HMAC-SHA256 digest stored in `admin_credentials`. While
  no password is set the dashboard keeps its legacy dev behaviour (the
  `x-wallet-address` header is trusted). Once a password exists, header-only
  identification stops working and the dashboard must log in through
  `POST /admin/password/login`, which issues a regular wallet session token.
  """

  import Ecto.Query

  alias BlockchainApp.Admin.Credential
  alias BlockchainApp.Repo

  @iterations 100_000
  @min_length 8

  @doc "True when an admin password has been configured."
  def password_set? do
    Repo.exists?(from c in Credential, select: 1, limit: 1)
  rescue
    _ -> false
  end

  @doc "True when password auth replaces the legacy dev wallet header."
  def gate_enabled? do
    password_set?() and not ton_proof_enabled?()
  end

  @doc "Password endpoints are only meaningful when ton_proof is disabled."
  def setup_allowed?, do: not ton_proof_enabled?()

  @doc """
  Store the admin password. Only succeeds while no password is set; the
  first-writer lock mirrors `Admin.bootstrap_admin/1`.
  """
  def set_password(password) when is_binary(password) do
    if String.length(password) >= @min_length do
      Repo.transaction(fn ->
        Repo.query!("SELECT pg_advisory_xact_lock(872341002)")

        if password_set?() do
          Repo.rollback(:already_set)
        else
          %Credential{}
          |> Credential.changeset(%{password_hash: hash_password(password)})
          |> Repo.insert!()

          :ok
        end
      end)
      |> case do
        {:ok, :ok} -> :ok
        {:error, :already_set} -> {:error, :already_set}
        {:error, reason} -> {:error, reason}
      end
    else
      {:error, :password_too_short}
    end
  end

  def set_password(_), do: {:error, :password_too_short}

  @doc "Constant-time check of a plaintext password against the stored hash."
  def verify_password(password) when is_binary(password) do
    case Repo.one(from c in Credential, order_by: [desc: c.id], limit: 1) do
      %Credential{password_hash: stored} -> verify_hash(password, stored)
      nil -> false
    end
  rescue
    _ -> false
  end

  def verify_password(_), do: false

  defp ton_proof_enabled?,
    do: Application.get_env(:blockchain_app, :ton_proof_enabled, true)

  defp hash_password(password) do
    salt = :crypto.strong_rand_bytes(16)
    hash = :crypto.pbkdf2_hmac(:sha256, password, salt, @iterations, 32)

    "pbkdf2$sha256$#{@iterations}$#{Base.encode16(salt, case: :lower)}$" <>
      Base.encode16(hash, case: :lower)
  end

  defp verify_hash(password, stored) do
    with ["pbkdf2", "sha256", iterations, salt_hex, hash_hex] <-
           String.split(stored, "$"),
         {iterations, ""} <- Integer.parse(iterations),
         {:ok, salt} <- Base.decode16(salt_hex, case: :mixed),
         {:ok, expected} <- Base.decode16(hash_hex, case: :mixed) do
      actual = :crypto.pbkdf2_hmac(:sha256, password, salt, iterations, 32)
      Plug.Crypto.secure_compare(actual, expected)
    else
      _ -> false
    end
  end
end
