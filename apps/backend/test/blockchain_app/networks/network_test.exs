defmodule BlockchainApp.Networks.NetworkTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Networks.Network

  describe "changeset/2" do
    test "valid attrs" do
      changeset = Network.changeset(%Network{}, %{"name" => "TON", "testnet" => true})
      assert changeset.valid?
    end

    test "requires name" do
      changeset = Network.changeset(%Network{}, %{"testnet" => true})
      refute changeset.valid?
      assert %{name: ["can't be blank"]} = errors_on(changeset)
    end

    test "rejects too long name" do
      changeset = Network.changeset(%Network{}, %{"name" => String.duplicate("a", 101)})
      refute changeset.valid?
      assert %{name: _} = errors_on(changeset)
    end

    test "unique constraint on name and testnet" do
      insert_network(%{"name" => "TON", "testnet" => true})

      changeset =
        %Network{}
        |> Network.changeset(%{"name" => "TON", "testnet" => true})
        |> Repo.insert()
        |> elem(1)

      assert %{name: ["has already been taken"]} = errors_on(changeset)
    end

    test "allows the same name on a different environment" do
      insert_network(%{"name" => "TON", "testnet" => true})

      changeset = Network.changeset(%Network{}, %{"name" => "TON", "testnet" => false})
      assert changeset.valid?
    end
  end
end
