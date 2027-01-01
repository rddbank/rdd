defmodule BlockchainApp.Admin.Credential do
  use Ecto.Schema

  import Ecto.Changeset

  schema "admin_credentials" do
    field :password_hash, :string

    timestamps()
  end

  def changeset(credential, attrs) do
    credential
    |> cast(attrs, [:password_hash])
    |> validate_required([:password_hash])
  end
end
