defmodule BlockchainApp.Wallets.WalletTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Wallets.Wallet

  describe "changeset/2" do
    test "valid attrs" do
      changeset = Wallet.changeset(%Wallet{}, %{"address" => ton_address()})
      assert changeset.valid?
    end

    test "requires address" do
      changeset = Wallet.changeset(%Wallet{}, %{})
      refute changeset.valid?
      assert %{address: ["can't be blank"]} = errors_on(changeset)
    end

    test "rejects invalid TON address" do
      changeset = Wallet.changeset(%Wallet{}, %{"address" => "not-an-address"})
      refute changeset.valid?
      assert %{address: [msg]} = errors_on(changeset)
      assert msg =~ "valid"
    end

    test "rejects too long address" do
      changeset =
        Wallet.changeset(%Wallet{}, %{"address" => String.duplicate("a", 201)})

      refute changeset.valid?
      assert %{address: _} = errors_on(changeset)
    end

    test "unique constraint on address" do
      insert_wallet(%{"address" => ton_address()})

      changeset =
        %Wallet{}
        |> Wallet.changeset(%{"address" => ton_address()})
        |> Repo.insert()
        |> elem(1)

      assert %{address: ["has already been taken"]} = errors_on(changeset)
    end
  end
end
