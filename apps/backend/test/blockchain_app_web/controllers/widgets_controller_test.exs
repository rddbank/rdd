defmodule BlockchainAppWeb.WidgetsControllerTest do
  use BlockchainApp.ConnCase, async: true

  alias BlockchainApp.Widgets

  setup do
    project = insert_project()
    {:ok, project: project}
  end

  describe "GET /admin/widgets" do
    test "lists widgets for the wallet's projects", %{conn: conn, project: project} do
      insert_widget(%{project: project, title: "Link A"})
      insert_widget(%{project: project, title: "Link B", type: "paywall"})

      conn = get(conn, "/admin/widgets?wallet_address=#{project.wallet_address}")
      body = json_response(conn, 200)

      assert body["status"] == "ok"
      assert length(body["widgets"]) == 2
      assert Enum.all?(body["widgets"], &(&1["payment_url"] =~ "/api/widgets?widget="))
    end

    test "filters by project_id", %{conn: conn, project: project} do
      other = insert_project(%{"wallet_address" => other_ton_address()})
      insert_widget(%{project: project})
      insert_widget(%{project: other})

      conn =
        get(
          conn,
          "/admin/widgets?wallet_address=#{project.wallet_address}&project_id=#{project.id}"
        )

      body = json_response(conn, 200)
      assert length(body["widgets"]) == 1
      assert hd(body["widgets"])["project_id"] == project.id
    end
  end

  describe "POST /admin/widgets" do
    test "creates a payment link widget", %{conn: conn, project: project} do
      conn =
        post(conn, "/admin/widgets", %{
          "project_id" => project.id,
          "type" => "payment_link",
          "title" => "Pay for coffee",
          "amount" => "5",
          "currency_symbol" => project.currency_symbol
        })

      body = json_response(conn, 201)
      widget = body["widget"]

      assert widget["type"] == "payment_link"
      assert widget["title"] == "Pay for coffee"
      assert widget["widget_uid"] =~ "w_"
      assert widget["payment_url"] =~ widget["widget_uid"]
    end

    test "requires amount and billing_period for subscriptions", %{
      conn: conn,
      project: project
    } do
      conn =
        post(conn, "/admin/widgets", %{
          "project_id" => project.id,
          "type" => "subscription",
          "title" => "Monthly"
        })

      assert json_response(conn, 422)["error"] == "validation_error"
    end

    test "creates a subscription widget", %{conn: conn, project: project} do
      conn =
        post(conn, "/admin/widgets", %{
          "project_id" => project.id,
          "type" => "subscription",
          "title" => "Pro plan",
          "amount" => "10",
          "billing_period" => "month",
          "currency_symbol" => project.currency_symbol
        })

      body = json_response(conn, 201)
      assert body["widget"]["billing_period"] == "month"
    end

    test "rejects unknown project", %{conn: conn} do
      conn =
        post(conn, "/admin/widgets", %{
          "project_id" => 999_999_999,
          "type" => "payment_link"
        })

      assert json_response(conn, 404)["error"] == "project_not_found"
    end

    test "rejects invalid type", %{conn: conn, project: project} do
      conn =
        post(conn, "/admin/widgets", %{
          "project_id" => project.id,
          "type" => "crypto_miner"
        })

      assert json_response(conn, 422)["error"] == "validation_error"
    end
  end

  describe "PATCH /admin/widgets/:widget_uid" do
    test "updates widget fields", %{conn: conn, project: project} do
      widget = insert_widget(%{project: project, title: "Old"})

      conn =
        patch(conn, "/admin/widgets/#{widget.widget_uid}", %{
          "title" => "New title",
          "is_active" => false
        })

      body = json_response(conn, 200)
      assert body["widget"]["title"] == "New title"
      assert body["widget"]["is_active"] == false
    end

    test "returns 404 for unknown widget", %{conn: conn} do
      conn = patch(conn, "/admin/widgets/w_nope", %{"title" => "x"})
      assert json_response(conn, 404)["error"] == "widget_not_found"
    end
  end

  describe "DELETE /admin/widgets/:widget_uid" do
    test "deletes widget", %{conn: conn, project: project} do
      widget = insert_widget(%{project: project})

      conn = delete(conn, "/admin/widgets/#{widget.widget_uid}")
      assert json_response(conn, 200)["status"] == "ok"
      assert Widgets.get_widget_by_uid(widget.widget_uid) == nil
    end
  end

  describe "permission enforcement" do
    test "rejects requests without permission", _conn do
      conn =
        Phoenix.ConnTest.build_conn()
        |> Plug.Conn.put_req_header("x-wallet-address", "EQNoPerms")
        |> get("/admin/widgets")

      assert json_response(conn, 403)["error"] == "forbidden"
    end
  end
end
