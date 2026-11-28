defmodule BlockchainApp.Transactions.BlockchainTransactionTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.Transactions.BlockchainTransaction

  setup do
    project = insert_project()
    {:ok, project: project}
  end

  defp valid_attrs(project, overrides \\ %{}) do
    Map.merge(transaction_attrs(project), overrides)
  end

  describe "changeset/2" do
    test "valid attrs insert successfully", %{project: project} do
      {:ok, tx} =
        %BlockchainTransaction{}
        |> BlockchainTransaction.changeset(valid_attrs(project))
        |> Repo.insert()

      assert tx.status == "pending"
      assert tx.confirmations == 0
    end

    test "requires mandatory fields" do
      changeset = BlockchainTransaction.changeset(%BlockchainTransaction{}, %{})
      refute changeset.valid?

      errors = errors_on(changeset)

      for field <-
            ~w(id status amount currency_symbol event_timestamp expiration_time tx_hash wallet_address project_id)a do
        assert errors[field], "expected error on #{field}"
      end
    end

    test "rejects unknown status", %{project: project} do
      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{"status" => "weird"})
        )

      refute changeset.valid?
      assert %{status: ["is invalid"]} = errors_on(changeset)
    end

    test "accepts all known statuses", %{project: project} do
      for status <- BlockchainTransaction.statuses() do
        attrs =
          valid_attrs(project, %{
            "status" => status,
            "tx_hash" => "h-#{status}-#{System.unique_integer([:positive])}"
          })

        changeset = BlockchainTransaction.changeset(%BlockchainTransaction{}, attrs)
        assert changeset.valid?, "expected valid changeset for status #{status}"
      end
    end

    test "rejects non-positive amount", %{project: project} do
      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{"amount" => Decimal.new("0")})
        )

      refute changeset.valid?
      assert %{amount: _} = errors_on(changeset)
    end

    test "rejects expiration_time before event_timestamp", %{project: project} do
      now = System.system_time(:second)

      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{
            "event_timestamp" => now,
            "expiration_time" => DateTime.from_unix!(now - 10, :second)
          })
        )

      refute changeset.valid?
      assert %{expiration_time: ["must be after event_timestamp"]} = errors_on(changeset)
    end

    test "rejects invalid wallet address when network resolves", %{project: project} do
      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{"wallet_address" => "definitely-not-an-address"})
        )

      refute changeset.valid?
      assert %{wallet_address: _} = errors_on(changeset)
    end

    test "rejects invalid from_address", %{project: project} do
      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{"from_address" => "bad-address"})
        )

      refute changeset.valid?
      assert %{from_address: _} = errors_on(changeset)
    end

    test "accepts empty from_address", %{project: project} do
      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{"from_address" => ""})
        )

      assert changeset.valid?
    end

    test "rejects invalid success_url", %{project: project} do
      changeset =
        BlockchainTransaction.changeset(
          %BlockchainTransaction{},
          valid_attrs(project, %{"success_url" => "notaurl"})
        )

      refute changeset.valid?
      assert %{success_url: _} = errors_on(changeset)
    end

    test "accepts valid http and https urls", %{project: project} do
      for url <- ["https://ok.example.com/cb", "http://ok.example.com", nil, ""] do
        changeset =
          BlockchainTransaction.changeset(
            %BlockchainTransaction{},
            valid_attrs(project, %{"callback_url" => url})
          )

        assert changeset.valid?, "expected valid for callback_url=#{inspect(url)}"
      end
    end

    test "unique constraint on tx_hash", %{project: project} do
      attrs = valid_attrs(project)
      insert_transaction(project, attrs)

      dup_attrs = Map.put(attrs, "id", "tx-dup-#{System.unique_integer([:positive])}")

      changeset =
        %BlockchainTransaction{}
        |> BlockchainTransaction.changeset(dup_attrs)
        |> Repo.insert()
        |> elem(1)

      assert %{tx_hash: ["has already been taken"]} = errors_on(changeset)
    end
  end
end
