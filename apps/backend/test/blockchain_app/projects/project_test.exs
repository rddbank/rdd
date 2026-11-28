defmodule BlockchainApp.Projects.ProjectTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Projects.Project

  setup do
    network = insert_network()
    currency = insert_currency(network: network)
    {:ok, network: network, currency: currency}
  end

  defp valid_attrs(network, currency, overrides \\ %{}) do
    Map.merge(
      %{
        "project_name" => "My Project",
        "currency_symbol" => currency.symbol,
        "wallet_address" => ton_address(),
        "network_id" => network.id,
        "min_amount" => Decimal.new("1"),
        "max_amount" => Decimal.new("100"),
        "finalization_time" => 1800,
        "secret_key" => :crypto.strong_rand_bytes(32),
        "is_active" => true
      },
      overrides
    )
  end

  describe "changeset/2" do
    test "valid attrs produce a valid changeset and insert", %{network: n, currency: c} do
      insert_wallet(%{"address" => ton_address()})

      {:ok, project} =
        %Project{}
        |> Project.changeset(valid_attrs(n, c))
        |> Repo.insert()

      assert Repo.reload!(project).project_uid
      assert project.is_active == true
    end

    test "requires mandatory fields" do
      changeset = Project.changeset(%Project{}, %{})
      refute changeset.valid?

      errors = errors_on(changeset)

      for field <-
            ~w(project_name currency_symbol wallet_address network_id min_amount max_amount finalization_time)a do
        assert errors[field], "expected error on #{field}"
      end
    end

    test "rejects max_amount below min_amount", %{network: n, currency: c} do
      changeset =
        Project.changeset(
          %Project{},
          valid_attrs(n, c, %{
            "min_amount" => Decimal.new("100"),
            "max_amount" => Decimal.new("1")
          })
        )

      refute changeset.valid?
      assert %{max_amount: ["must be greater than or equal to min_amount"]} = errors_on(changeset)
    end

    test "rejects negative amounts", %{network: n, currency: c} do
      changeset =
        Project.changeset(%Project{}, valid_attrs(n, c, %{"min_amount" => Decimal.new("-5")}))

      refute changeset.valid?
      assert %{min_amount: _} = errors_on(changeset)
    end

    test "rejects non-positive finalization_time", %{network: n, currency: c} do
      changeset =
        Project.changeset(%Project{}, valid_attrs(n, c, %{"finalization_time" => 0}))

      refute changeset.valid?
      assert %{finalization_time: _} = errors_on(changeset)
    end

    test "rejects short secret_key", %{network: n, currency: c} do
      changeset =
        Project.changeset(%Project{}, valid_attrs(n, c, %{"secret_key" => "short"}))

      refute changeset.valid?
      assert %{secret_key: ["must be at least 32 bytes"]} = errors_on(changeset)
    end

    test "rejects invalid wallet address for TON network", %{network: n, currency: c} do
      changeset =
        Project.changeset(%Project{}, valid_attrs(n, c, %{"wallet_address" => "bad-address"}))

      refute changeset.valid?
      assert %{wallet_address: _} = errors_on(changeset)
    end

    test "rejects invalid merchant_url", %{network: n, currency: c} do
      changeset =
        Project.changeset(%Project{}, valid_attrs(n, c, %{"merchant_url" => "notaurl"}))

      refute changeset.valid?
      assert %{merchant_url: _} = errors_on(changeset)
    end

    test "accepts nil or empty merchant_url", %{network: n, currency: c} do
      for value <- [nil, ""] do
        changeset =
          Project.changeset(%Project{}, valid_attrs(n, c, %{"merchant_url" => value}))

        assert changeset.valid?, "expected valid for merchant_url=#{inspect(value)}"
      end
    end

    test "skips wallet validation when network cannot be resolved", %{currency: c} do
      fake_network = %{id: 999_999}

      changeset =
        Project.changeset(
          %Project{},
          valid_attrs(fake_network, c, %{"wallet_address" => "bad-address"})
        )

      # FK is only enforced on insert; changeset stays valid and skips address checks
      assert changeset.valid?
      refute Map.has_key?(errors_on(changeset), :wallet_address)
    end
  end
end
