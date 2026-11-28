defmodule BlockchainApp.TransactionComments.TransactionCommentTest do
  use BlockchainApp.DataCase, async: true

  alias BlockchainApp.TransactionComments.TransactionComment

  setup do
    project = insert_project()
    tx = insert_transaction(project)
    {:ok, tx: tx}
  end

  describe "changeset/2" do
    test "valid attrs" do
      changeset =
        TransactionComment.changeset(%TransactionComment{}, %{
          "transaction_id" => "tx1",
          "comment" => "hi"
        })

      assert changeset.valid?
      assert get_field(changeset, :is_public) == true
    end

    test "requires transaction_id and comment" do
      changeset = TransactionComment.changeset(%TransactionComment{}, %{})
      refute changeset.valid?
      errors = errors_on(changeset)
      assert errors.transaction_id
      assert errors.comment
    end

    test "rejects empty and too long comments" do
      for comment <- ["", String.duplicate("a", 501)] do
        changeset =
          TransactionComment.changeset(%TransactionComment{}, %{
            "transaction_id" => "tx1",
            "comment" => comment
          })

        refute changeset.valid?
        assert %{comment: _} = errors_on(changeset)
      end
    end

    test "insert_comment fixture works", %{tx: tx} do
      comment = insert_comment(%{"transaction_id" => tx.id, "comment" => "hello"})
      assert comment.is_public == true
    end
  end
end
