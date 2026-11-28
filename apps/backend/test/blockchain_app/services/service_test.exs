defmodule BlockchainApp.Services.ServiceTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Services.Service

  setup do
    network = insert_network()
    currency = insert_currency(network: network)
    {:ok, network: network, currency: currency}
  end

  defp valid_attrs(network, currency, overrides \\ %{}) do
    Map.merge(
      %{
        "title" => "My Service",
        "price" => Decimal.new("9.99"),
        "currency_symbol" => currency.symbol,
        "wallet_address" => ton_address(),
        "network_id" => network.id,
        "is_active" => true
      },
      overrides
    )
  end

  describe "changeset/2" do
    test "valid attrs generate a service_uid and insert", %{network: n, currency: c} do
      insert_wallet(%{"address" => ton_address()})

      {:ok, service} =
        %Service{}
        |> Service.changeset(valid_attrs(n, c))
        |> Repo.insert()

      assert service.service_uid =~ ~r/^\d+_[0-9a-f]{32}$/
      assert service.is_active == true
    end

    test "keeps a provided service_uid", %{network: n, currency: c} do
      # service_uid is read via Map.get(attrs, :service_uid), so pass atom keys
      attrs =
        n
        |> valid_attrs(c)
        |> Map.new(fn {k, v} -> {String.to_atom(k), v} end)
        |> Map.put(:service_uid, "custom-uid")

      changeset = Service.changeset(%Service{}, attrs)

      assert changeset.valid?
      assert get_field(changeset, :service_uid) == "custom-uid"
    end

    test "requires mandatory fields" do
      changeset = Service.changeset(%Service{}, %{})
      refute changeset.valid?

      errors = errors_on(changeset)

      for field <- ~w(title price currency_symbol wallet_address network_id)a do
        assert errors[field], "expected error on #{field}"
      end
    end

    test "rejects negative price", %{network: n, currency: c} do
      changeset =
        Service.changeset(%Service{}, valid_attrs(n, c, %{"price" => Decimal.new("-1")}))

      refute changeset.valid?
      assert %{price: _} = errors_on(changeset)
    end

    test "rejects invalid wallet address", %{network: n, currency: c} do
      changeset =
        Service.changeset(%Service{}, valid_attrs(n, c, %{"wallet_address" => "bad"}))

      refute changeset.valid?
      assert %{wallet_address: _} = errors_on(changeset)
    end

    test "unique constraint on service_uid", %{network: n, currency: c} do
      insert_wallet(%{"address" => ton_address()})

      attrs = atomize(valid_attrs(n, c, %{service_uid: "dup"}))

      assert {:ok, _} =
               %Service{} |> Service.changeset(attrs) |> Repo.insert()

      changeset =
        %Service{}
        |> Service.changeset(attrs)
        |> Repo.insert()
        |> elem(1)

      assert %{service_uid: ["has already been taken"]} = errors_on(changeset)
    end
  end

  defp atomize(map) do
    Map.new(map, fn
      {k, v} when is_binary(k) -> {String.to_existing_atom(k), v}
      {k, v} -> {k, v}
    end)
  end

  describe "generate_service_uid/0" do
    test "produces timestamp_uuid format" do
      uid = Service.generate_service_uid()
      assert uid =~ ~r/^\d+_[0-9a-f]{32}$/
      refute Service.generate_service_uid() == uid
    end
  end
end
