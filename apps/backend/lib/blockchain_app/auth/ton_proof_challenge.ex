defmodule BlockchainApp.Auth.TonProofChallenge do
  use Ecto.Schema
  import Ecto.Changeset

  @primary_key {:payload, :string, []}

  schema "ton_proof_challenges" do
    field :expires_at, :utc_datetime
    field :consumed_at, :utc_datetime

    timestamps(type: :utc_datetime)
  end

  def changeset(challenge, attrs) do
    challenge
    |> cast(attrs, [:payload, :expires_at])
    |> validate_required([:payload, :expires_at])
  end
end
