defmodule BlockchainApp.Products.ProductTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Products.Product

  setup do
    network = insert_network()
    currency = insert_currency(network: network)
    {:ok, network: network, currency: currency}
  end

  defp valid_attrs(network, currency, overrides \\ %{}) do
    Map.merge(
      %{
        "title" => "My Product",
        "price" => Decimal.new("19.99"),
        "quantity" => 3,
        "currency_symbol" => currency.symbol,
        "wallet_address" => ton_address(),
        "network_id" => network.id,
        "is_active" => true
      },
      overrides
    )
  end

  describe "changeset/2" do
    test "valid attrs generate a product_uid and insert", %{network: n, currency: c} do
      insert_wallet(%{"address" => ton_address()})

      {:ok, product} =
        %Product{}
        |> Product.changeset(valid_attrs(n, c))
        |> Repo.insert()

      assert product.product_uid =~ ~r/^\d+_[0-9a-f]{32}$/
      assert product.quantity == 3
    end

    test "requires mandatory fields" do
      changeset = Product.changeset(%Product{}, %{})
      refute changeset.valid?

      errors = errors_on(changeset)

      for field <- ~w(title price quantity currency_symbol wallet_address network_id)a do
        assert errors[field], "expected error on #{field}"
      end
    end

    test "rejects negative price and quantity", %{network: n, currency: c} do
      changeset =
        Product.changeset(
          %Product{},
          valid_attrs(n, c, %{"price" => Decimal.new("-1"), "quantity" => -2})
        )

      refute changeset.valid?
      errors = errors_on(changeset)
      assert errors.price
      assert errors.quantity
    end

    test "rejects invalid wallet address", %{network: n, currency: c} do
      changeset =
        Product.changeset(%Product{}, valid_attrs(n, c, %{"wallet_address" => "bad"}))

      refute changeset.valid?
      assert %{wallet_address: _} = errors_on(changeset)
    end

    test "unique constraint on product_uid", %{network: n, currency: c} do
      insert_wallet(%{"address" => ton_address()})

      attrs = atomize(valid_attrs(n, c, %{product_uid: "dup"}))

      assert {:ok, _} =
               %Product{} |> Product.changeset(attrs) |> Repo.insert()

      changeset =
        %Product{}
        |> Product.changeset(attrs)
        |> Repo.insert()
        |> elem(1)

      assert %{product_uid: ["has already been taken"]} = errors_on(changeset)
    end
  end

  defp atomize(map) do
    Map.new(map, fn
      {k, v} when is_binary(k) -> {String.to_existing_atom(k), v}
      {k, v} -> {k, v}
    end)
  end

  describe "generate_product_uid/0" do
    test "produces timestamp_uuid format" do
      uid = Product.generate_product_uid()
      assert uid =~ ~r/^\d+_[0-9a-f]{32}$/
      refute Product.generate_product_uid() == uid
    end
  end
end
