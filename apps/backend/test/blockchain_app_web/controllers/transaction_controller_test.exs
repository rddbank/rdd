defmodule BlockchainAppWeb.TransactionControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Repo
  alias BlockchainApp.Transactions.BlockchainTransaction

  setup do
    project = insert_project()
    {:ok, project: project}
  end

  describe "GET /transactions (index)" do
    test "returns 404 without project_uid", %{conn: conn} do
      conn = get(conn, ~p"/transactions")
      assert json_response(conn, 404)["error"] == "project_not_found"
    end

    test "returns 404 for unknown project", %{conn: conn} do
      conn = get(conn, ~p"/transactions?project_uid=#{Ecto.UUID.generate()}")
      assert json_response(conn, 404)["error"] == "project_not_found"
    end

    test "lists transactions for project", %{conn: conn, project: project} do
      tx = insert_transaction(project, %{"status" => "confirmed"})

      conn = get(conn, ~p"/transactions?project_uid=#{project.project_uid}")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert [%{"id" => id} | _] = body["transactions"]
      assert id == tx.id
      assert body["meta"]["returned"] >= 1
    end

    test "respects limit and offset", %{conn: conn, project: project} do
      for _ <- 1..3, do: insert_transaction(project)

      conn = get(conn, ~p"/transactions?project_uid=#{project.project_uid}&limit=2&offset=0")
      body = json_response(conn, 200)
      assert length(body["transactions"]) == 2
      assert body["meta"]["limit"] == 2
    end
  end

  describe "GET /transaction/:id/status" do
    test "returns 404 for unknown transaction", %{conn: conn} do
      conn = get(conn, ~p"/transaction/nope/status")
      assert json_response(conn, 404)["error"] == "transaction_not_found"
    end

    test "returns status for finalized transaction without chain check", %{
      conn: conn,
      project: project
    } do
      tx = insert_transaction(project, %{"status" => "confirmed"})
      conn = get(conn, ~p"/transaction/#{tx.id}/status")
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["tx"]["status"] == "confirmed"
    end
  end

  describe "GET /transaction/:id/info" do
    test "returns 404 for unknown transaction", %{conn: conn} do
      conn = get(conn, ~p"/transaction/nope/info")
      assert json_response(conn, 404)
    end

    test "returns formatted transaction", %{conn: conn, project: project} do
      tx = insert_transaction(project)
      conn = get(conn, ~p"/transaction/#{tx.id}/info")
      body = json_response(conn, 200)
      assert body["tx"]["id"] == tx.id
      assert body["tx"]["network"] == "TON"
    end

    test "returns only the invoiced currency without routing config", %{
      conn: conn,
      project: project
    } do
      tx = insert_transaction(project)
      conn = get(conn, ~p"/transaction/#{tx.id}/info")
      options = json_response(conn, 200)["options"]

      assert [%{"symbol" => "TON", "is_current" => true}] = options
    end

    test "returns accepted routing currencies on the tx network", %{
      conn: conn,
      project: project
    } do
      network = Repo.get(BlockchainApp.Networks.Network, project.network_id)

      gram =
        insert_currency(%{
          "symbol" => "GRAM",
          "name" => "Gram",
          "decimals" => 9,
          "network" => network
        })

      project =
        Repo.update!(
          Ecto.Changeset.change(project, %{
            routing_settings: %{
              "accepted" => ["TON@#{network.id}", "GRAM@#{network.id}"]
            }
          })
        )

      assert gram.symbol == "GRAM"

      tx = insert_transaction(project)
      conn = get(conn, ~p"/transaction/#{tx.id}/info")
      options = json_response(conn, 200)["options"]

      assert [%{"symbol" => "TON", "is_current" => true}, %{"symbol" => "GRAM"}] =
               options
    end
  end

  describe "POST /transaction/:id/select" do
    setup %{project: project} do
      network = Repo.get(BlockchainApp.Networks.Network, project.network_id)

      insert_currency(%{
        "symbol" => "GRAM",
        "name" => "Gram",
        "decimals" => 9,
        "network" => network
      })

      project =
        Repo.update!(
          Ecto.Changeset.change(project, %{
            routing_settings: %{
              "accepted" => ["TON@#{network.id}", "GRAM@#{network.id}"]
            }
          })
        )

      %{routed_project: project}
    end

    test "creates a transaction in the selected currency", %{
      conn: conn,
      routed_project: project
    } do
      tx = insert_transaction(project, %{"amount" => Decimal.new("10.5")})

      conn =
        post(conn, ~p"/transaction/#{tx.id}/select", %{
          "currency" => "GRAM",
          "rates" => %{"TON" => 3.0, "GRAM" => 1.5}
        })

      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["tx"]["currency_symbol"] == "GRAM"
      assert Decimal.equal?(Decimal.new(body["tx"]["amount"]), Decimal.new("21"))
      assert body["tx"]["id"] != tx.id
      assert body["frontend_link"] =~ "/?id=#{body["tx"]["id"]}"
    end

    test "rejects a currency outside the accepted set", %{
      conn: conn,
      routed_project: project
    } do
      tx = insert_transaction(project)

      conn =
        post(conn, ~p"/transaction/#{tx.id}/select", %{
          "currency" => "USDT",
          "rates" => %{"TON" => 3.0, "USDT" => 1.0}
        })

      assert json_response(conn, 400)["error"] == "currency_not_allowed"
    end

    test "rejects missing rates", %{conn: conn, routed_project: project} do
      tx = insert_transaction(project)

      conn =
        post(conn, ~p"/transaction/#{tx.id}/select", %{"currency" => "GRAM"})

      assert json_response(conn, 400)["error"] == "missing_rates"
    end

    test "rejects a finalized transaction", %{conn: conn, routed_project: project} do
      tx = insert_transaction(project, %{"status" => "confirmed"})

      conn =
        post(conn, ~p"/transaction/#{tx.id}/select", %{
          "currency" => "GRAM",
          "rates" => %{"TON" => 3.0, "GRAM" => 1.5}
        })

      assert json_response(conn, 400)["error"] == "transaction_not_pending"
    end
  end

  describe "GET /transaction/:id/comments" do
    test "returns only public comments", %{conn: conn, project: project} do
      tx = insert_transaction(project)

      insert_comment(%{"transaction_id" => tx.id, "comment" => "public one", "is_public" => true})

      insert_comment(%{
        "transaction_id" => tx.id,
        "comment" => "private one",
        "is_public" => false
      })

      other_tx = insert_transaction(project)

      insert_comment(%{
        "transaction_id" => other_tx.id,
        "comment" => "other",
        "is_public" => true
      })

      conn = get(conn, ~p"/transaction/#{tx.id}/comments")
      body = json_response(conn, 200)
      comments = body["comments"]
      assert [%{"comment" => "public one"}] = comments
    end
  end

  describe "GET /transaction/:id/redirect" do
    test "returns 404 for unknown transaction", %{conn: conn} do
      conn = get(conn, ~p"/transaction/nope/redirect")
      assert json_response(conn, 404)
    end

    test "redirects confirmed transaction to success_url", %{conn: conn, project: project} do
      tx =
        insert_transaction(project, %{
          "status" => "confirmed",
          "success_url" => "https://merchant.example.com/ok",
          "failed_url" => "https://merchant.example.com/fail"
        })

      conn = get(conn, ~p"/transaction/#{tx.id}/redirect")
      assert conn.status == 302
      assert redirected_to(conn) == "https://merchant.example.com/ok"
    end

    test "redirects failed transaction to failed_url", %{conn: conn, project: project} do
      tx =
        insert_transaction(project, %{
          "status" => "failed",
          "success_url" => "https://merchant.example.com/ok",
          "failed_url" => "https://merchant.example.com/fail"
        })

      conn = get(conn, ~p"/transaction/#{tx.id}/redirect")
      assert conn.status == 302
      assert redirected_to(conn) == "https://merchant.example.com/fail"
    end

    test "returns 400 when no redirect url for status", %{conn: conn, project: project} do
      tx = insert_transaction(project, %{"status" => "confirmed"})

      conn = get(conn, ~p"/transaction/#{tx.id}/redirect")
      body = json_response(conn, 400)
      assert body["error"] == "no_redirect_url_for_status"
    end
  end

  describe "POST /transaction" do
    test "returns 400 with missing fields", %{conn: conn} do
      conn = post(conn, ~p"/transaction", %{"project_uid" => "x"})
      body = json_response(conn, 400)
      assert body["error"] == "missing_fields"
    end

    test "returns 404 for unknown project", %{conn: conn} do
      conn =
        post(conn, ~p"/transaction", %{
          "project_uid" => Ecto.UUID.generate(),
          "amount" => "1",
          "currency" => "TON",
          "success_url" => "https://a.com",
          "failed_url" => "https://a.com",
          "callback_url" => "https://a.com"
        })

      assert json_response(conn, 404)["error"] == "project_not_found"
    end

    test "returns 403 for invalid signature", %{conn: _conn, project: project} do
      body =
        Jason.encode!(%{
          "project_uid" => project.project_uid,
          "amount" => "5",
          "currency" => "TON",
          "success_url" => "https://a.com/ok",
          "failed_url" => "https://a.com/fail",
          "callback_url" => "https://a.com/cb"
        })

      conn =
        build_conn()
        |> put_req_header("content-type", "application/json")
        |> put_req_header("x-signature", "deadbeef")
        |> post(~p"/transaction", body)

      assert json_response(conn, 403)["error"] == "invalid_signature"
    end

    test "creates transaction with valid signature", %{conn: _conn, project: project} do
      body =
        Jason.encode!(%{
          "project_uid" => project.project_uid,
          "amount" => "5",
          "currency" => "TON",
          "success_url" => "https://a.com/ok",
          "failed_url" => "https://a.com/fail",
          "callback_url" => "https://a.com/cb",
          "title" => "Payment"
        })

      signature =
        :crypto.mac(:hmac, :sha256, project.secret_key, body)
        |> Base.encode16(case: :lower)

      conn =
        build_conn()
        |> put_req_header("content-type", "application/json")
        |> put_req_header("x-signature", signature)
        |> post(~p"/transaction", body)

      resp = json_response(conn, 200)
      assert resp["status"] == "ok"
      assert resp["tx"]["status"] == "pending"
      assert resp["tx"]["amount"] in ["5", "5.0", 5, 5.0]
      assert resp["frontend_link"] =~ "/?id="

      assert Repo.get(BlockchainTransaction, resp["tx"]["id"])
    end

    test "returns 400 for amount below project minimum", %{conn: _conn, project: project} do
      body =
        Jason.encode!(%{
          "project_uid" => project.project_uid,
          "amount" => "0.0001",
          "currency" => "TON",
          "success_url" => "https://a.com/ok",
          "failed_url" => "https://a.com/fail",
          "callback_url" => "https://a.com/cb"
        })

      signature =
        :crypto.mac(:hmac, :sha256, project.secret_key, body)
        |> Base.encode16(case: :lower)

      conn =
        build_conn()
        |> put_req_header("content-type", "application/json")
        |> put_req_header("x-signature", signature)
        |> post(~p"/transaction", body)

      body_resp = json_response(conn, 400)
      assert body_resp["error"] == "amount_below_min"
    end
  end

  describe "POST /transaction/donation" do
    test "returns 400 with missing fields", %{conn: conn} do
      conn = post(conn, ~p"/transaction/donation", %{"project_uid" => "x"})
      assert json_response(conn, 400)["error"] == "missing_fields"
    end

    test "creates donation transaction with comment", %{conn: conn, project: project} do
      conn =
        post(conn, ~p"/transaction/donation", %{
          "project_uid" => project.project_uid,
          "amount" => "3.5",
          "currency" => "TON",
          "comment" => "Thanks!"
        })

      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["tx"]["status"] == "pending"

      comments =
        Repo.all(
          from(c in BlockchainApp.TransactionComments.TransactionComment,
            where: c.transaction_id == ^body["tx"]["id"]
          )
        )

      assert [%{comment: "Thanks!", is_public: true}] = comments
    end

    test "returns 404 for unknown project", %{conn: conn} do
      conn =
        post(conn, ~p"/transaction/donation", %{
          "project_uid" => Ecto.UUID.generate(),
          "amount" => "1",
          "currency" => "TON"
        })

      assert json_response(conn, 404)
    end
  end

  describe "POST /transaction/no_signature" do
    setup do
      # Disable TON proof verification for these tests (development mode)
      previous = Application.get_env(:blockchain_app, :ton_proof_enabled, true)
      Application.put_env(:blockchain_app, :ton_proof_enabled, false)
      on_exit(fn -> Application.put_env(:blockchain_app, :ton_proof_enabled, previous) end)
      :ok
    end

    test "returns 400 with missing fields", %{conn: conn} do
      conn = post(conn, ~p"/transaction/no_signature", %{"project_uid" => "x"})
      assert json_response(conn, 400)["error"] == "missing_fields"
    end

    test "creates transaction for wallet owner", %{conn: conn, project: project} do
      conn =
        post(conn, ~p"/transaction/no_signature", %{
          "project_uid" => project.project_uid,
          "amount" => "5",
          "currency" => "TON",
          "wallet_id" => project.wallet_address,
          "wallet_address" => ton_address(),
          "ton_proof" => %{"signature" => "x", "payload" => "y"}
        })

      body = json_response(conn, 200)
      assert body["status"] == "ok"

      assert BlockchainApp.Ton.Address.equal?(
               body["tx"]["wallet_address"],
               ton_address()
             )
    end

    test "returns 403 when wallet is not the project owner", %{conn: conn, project: project} do
      # wallet_id points to a different address
      other = insert_wallet(%{"address" => other_ton_address()})

      conn =
        post(conn, ~p"/transaction/no_signature", %{
          "project_uid" => project.project_uid,
          "amount" => "5",
          "currency" => "TON",
          "wallet_id" => other.id,
          "wallet_address" => other_ton_address(),
          "ton_proof" => %{}
        })

      assert json_response(conn, 403)["error"] == "wallet_not_owner"
    end
  end

  describe "GET /widgets" do
    test "returns 400 for invalid widget id", %{conn: conn} do
      conn = get(conn, ~p"/widgets?widgetId=abc&amount=5")
      assert json_response(conn, 400)["error"] == "invalid_widget_id"
    end

    test "returns 404 for unknown widget", %{conn: conn} do
      conn = get(conn, ~p"/widgets?widgetId=999999&amount=5")
      assert json_response(conn, 404)["error"] == "widget_not_found"
    end

    test "redirects to frontend link for valid widget", %{conn: conn, project: project} do
      widget = insert_widget(%{project: project})

      conn = get(conn, ~p"/widgets?widgetId=#{widget.id}&amount=5")
      assert conn.status == 302
      assert get_resp_header(conn, "location") |> hd() =~ "/?id="
    end

    test "returns 400 for invalid amount", %{conn: conn, project: project} do
      widget = insert_widget(%{project: project})

      conn = get(conn, ~p"/widgets?widgetId=#{widget.id}&amount=abc")
      assert json_response(conn, 400)["error"] == "invalid_amount"
    end

    test "redirects by widget_uid without amount for fixed-price widget", %{
      conn: conn,
      project: project
    } do
      widget =
        insert_widget(%{
          project: project,
          type: "pay_button",
          amount: Decimal.new("7.5")
        })

      conn = get(conn, ~p"/widgets?widget=#{widget.widget_uid}")
      assert conn.status == 302
      assert get_resp_header(conn, "location") |> hd() =~ "/?id="
    end

    test "returns 400 missing_amount for open widget without amount", %{
      conn: conn,
      project: project
    } do
      widget = insert_widget(%{project: project})

      conn = get(conn, ~p"/widgets?widget=#{widget.widget_uid}")
      assert json_response(conn, 400)["error"] == "missing_amount"
    end

    test "returns 403 for inactive widget", %{conn: conn, project: project} do
      widget = insert_widget(%{project: project, is_active: false})

      conn = get(conn, ~p"/widgets?widget=#{widget.widget_uid}&amount=5")
      assert json_response(conn, 403)["error"] == "widget_inactive"
    end
  end

  describe "callbacks" do
    test "send_callback returns 404 for unknown tx", %{conn: conn} do
      conn = post(conn, ~p"/transaction/nope/callback")
      assert json_response(conn, 404)
    end

    test "send_callback returns 400 without callback_url", %{conn: conn, project: project} do
      tx = insert_transaction(project)
      conn = post(conn, ~p"/transaction/#{tx.id}/callback")
      assert json_response(conn, 400)["error"] == "no_callback_url"
    end

    test "send_callback schedules callback when url present", %{conn: conn, project: project} do
      tx =
        insert_transaction(project, %{
          "callback_url" => "http://127.0.0.1:9/unreachable"
        })

      conn = post(conn, ~p"/transaction/#{tx.id}/callback")
      assert json_response(conn, 200)["message"] == "callback_scheduled"
    end

    test "send_callbacks returns 400 for invalid payload", %{conn: conn} do
      conn = post(conn, ~p"/transactions/callbacks", %{"foo" => "bar"})
      assert json_response(conn, 400)["error"] == "invalid_payload"
    end

    test "send_callbacks reports per-id results", %{conn: conn, project: project} do
      tx = insert_transaction(project, %{"callback_url" => "http://127.0.0.1:9/x"})

      conn = post(conn, ~p"/transactions/callbacks", %{"tx_ids" => [tx.id, "missing-id"]})
      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert length(body["results"]) == 2
    end
  end
end
