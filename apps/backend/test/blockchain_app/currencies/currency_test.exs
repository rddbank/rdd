defmodule BlockchainApp.Currencies.CurrencyTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Currencies.Currency

  describe "changeset/2" do
    test "valid attrs" do
      network = insert_network()

      changeset =
        Currency.changeset(%Currency{}, %{
          "symbol" => "TON",
          "name" => "The Open Network",
          "decimals" => 9,
          "network_id" => network.id
        })

      assert changeset.valid?
    end

    test "requires symbol, name and decimals" do
      changeset = Currency.changeset(%Currency{}, %{})
      refute changeset.valid?

      errors = errors_on(changeset)
      assert errors.symbol
      assert errors.name
      assert errors.decimals
    end

    test "rejects decimals out of range" do
      network = insert_network()

      for decimals <- [-1, 31] do
        changeset =
          Currency.changeset(%Currency{}, %{
            "symbol" => "X#{decimals}",
            "name" => "X",
            "decimals" => decimals,
            "network_id" => network.id
          })

        refute changeset.valid?
        assert %{decimals: _} = errors_on(changeset)
      end
    end

    test "foreign key constraint on network_id" do
      changeset =
        %Currency{}
        |> Currency.changeset(%{
          "symbol" => "GHOST",
          "name" => "Ghost",
          "decimals" => 9,
          "network_id" => 999_999
        })
        |> Repo.insert()
        |> elem(1)

      assert %{network_id: _} = errors_on(changeset)
    end
  end
end
