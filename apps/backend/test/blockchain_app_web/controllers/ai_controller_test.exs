defmodule BlockchainAppWeb.AIControllerTest do
  use BlockchainApp.ConnCase, async: false

  @ai_keys [
    :ai_base_url,
    :ai_api_key,
    :ai_model,
    :ai_provider,
    :ai_temperature,
    :ai_max_tokens,
    :ai_custom_instructions,
    :ai_extra_headers
  ]

  defp settings_file do
    Path.join(:code.priv_dir(:blockchain_app), "ai_settings.json")
  end

  setup do
    # AI settings live in app env plus a priv override file; isolate both.
    for key <- @ai_keys, do: Application.delete_env(:blockchain_app, key)
    File.rm(settings_file())

    on_exit(fn ->
      for key <- @ai_keys, do: Application.delete_env(:blockchain_app, key)
      File.rm(settings_file())
    end)

    :ok
  end

  describe "GET /admin/settings/ai" do
    test "returns default settings when unconfigured", %{conn: conn} do
      conn = get(conn, "/admin/settings/ai")
      body = json_response(conn, 200)

      assert body["status"] == "ok"
      assert body["ai"]["configured"] == false
      assert body["ai"]["api_key_set"] == false
      refute Map.has_key?(body["ai"], "api_key")
    end
  end

  describe "PUT /admin/settings/ai" do
    test "saves base url, model and api key", %{conn: conn} do
      conn =
        put(conn, "/admin/settings/ai", %{
          "ai" => %{
            "base_url" => "https://api.example.com/v1/",
            "api_key" => "sk-test-123",
            "model" => "test-model"
          }
        })

      body = json_response(conn, 200)
      assert body["status"] == "ok"
      assert body["ai"]["base_url"] == "https://api.example.com/v1"
      assert body["ai"]["model"] == "test-model"
      assert body["ai"]["api_key_set"] == true
      assert body["ai"]["configured"] == true
      refute Map.has_key?(body["ai"], "api_key")
    end

    test "keeps the stored api key when the field is omitted", %{conn: conn} do
      put(conn, "/admin/settings/ai", %{
        "ai" => %{
          "base_url" => "https://api.example.com/v1",
          "api_key" => "sk-keep",
          "model" => "m"
        }
      })

      conn = put(conn, "/admin/settings/ai", %{"ai" => %{"model" => "m2"}})
      body = json_response(conn, 200)

      assert body["ai"]["api_key_set"] == true
      assert body["ai"]["model"] == "m2"
    end

    test "rejects an invalid base url", %{conn: conn} do
      conn =
        put(conn, "/admin/settings/ai", %{
          "ai" => %{"base_url" => "not-a-url", "model" => "m"}
        })

      assert json_response(conn, 422)["error"] == "ai_update_failed"
    end

    test "saves extended provider options", %{conn: conn} do
      conn =
        put(conn, "/admin/settings/ai", %{
          "ai" => %{
            "provider" => "openrouter",
            "base_url" => "https://openrouter.ai/api/v1",
            "api_key" => "sk-or",
            "model" => "anthropic/claude-sonnet-4",
            "temperature" => 0.7,
            "max_tokens" => 4096,
            "custom_instructions" => "Always answer in Russian.",
            "extra_headers" => %{"HTTP-Referer" => "https://example.com", "X-Title" => "Admin"}
          }
        })

      body = json_response(conn, 200)
      ai = body["ai"]

      assert ai["provider"] == "openrouter"
      assert ai["temperature"] == 0.7
      assert ai["max_tokens"] == 4096
      assert ai["custom_instructions"] == "Always answer in Russian."
      assert ai["extra_headers"]["HTTP-Referer"] == "https://example.com"
      assert ai["configured"] == true
    end

    test "keeps stored values for absent keys and clears on empty", %{conn: conn} do
      put(conn, "/admin/settings/ai", %{
        "ai" => %{
          "base_url" => "https://api.example.com/v1",
          "api_key" => "sk-keep",
          "model" => "m",
          "temperature" => 0.5,
          "extra_headers" => %{"X-Test" => "1"}
        }
      })

      conn = put(conn, "/admin/settings/ai", %{"ai" => %{"model" => "m2"}})
      ai = json_response(conn, 200)["ai"]

      assert ai["base_url"] == "https://api.example.com/v1"
      assert ai["api_key_set"] == true
      assert ai["temperature"] == 0.5
      assert ai["extra_headers"]["X-Test"] == "1"

      conn =
        put(conn, "/admin/settings/ai", %{"ai" => %{"temperature" => "", "extra_headers" => %{}}})

      ai = json_response(conn, 200)["ai"]

      assert ai["temperature"] == nil
      assert ai["extra_headers"] == %{}
    end

    test "rejects invalid temperature, max_tokens and headers", %{conn: conn} do
      for ai <- [
            %{"base_url" => "https://a.com/v1", "model" => "m", "temperature" => 5},
            %{"base_url" => "https://a.com/v1", "model" => "m", "max_tokens" => 0},
            %{
              "base_url" => "https://a.com/v1",
              "model" => "m",
              "extra_headers" => %{"bad header" => "x"}
            },
            %{
              "base_url" => "https://a.com/v1",
              "model" => "m",
              "extra_headers" => %{"X-Bad" => "a\r\nb"}
            }
          ] do
        conn = put(conn, "/admin/settings/ai", %{"ai" => ai})
        assert json_response(conn, 422)["error"] == "ai_update_failed"
      end
    end
  end

  describe "GET /admin/settings/ai/models" do
    test "returns 422 when AI is not configured", %{conn: conn} do
      conn = get(conn, "/admin/settings/ai/models")
      assert json_response(conn, 422)["error"] == "ai_not_configured"
    end

    test "only needs a base url — model may be unset", %{conn: conn} do
      put(conn, "/admin/settings/ai", %{"ai" => %{"base_url" => "https://api.example.com/v1"}})

      conn = get(conn, "/admin/settings/ai/models")
      # Past the config gate it attempts the upstream call; any outcome other
      # than ai_not_configured proves listing does not require a model.
      body = Jason.decode!(conn.resp_body)
      refute body["error"] == "ai_not_configured"
    end
  end

  describe "POST /admin/settings/ai/test" do
    test "returns 422 when AI is not configured", %{conn: conn} do
      conn = post(conn, "/admin/settings/ai/test")
      assert json_response(conn, 422)["error"] == "ai_not_configured"
    end
  end

  describe "POST /admin/ai/chat" do
    test "returns 422 when AI is not configured", %{conn: conn} do
      conn =
        post(conn, "/admin/ai/chat", %{
          "messages" => [%{"role" => "user", "content" => "hi"}]
        })

      assert json_response(conn, 422)["error"] == "ai_not_configured"
    end

    test "rejects empty messages", %{conn: conn} do
      conn = post(conn, "/admin/ai/chat", %{"messages" => []})
      assert json_response(conn, 400)["error"] == "messages_required"
    end

    test "requires an admin wallet", %{conn: conn} do
      conn =
        conn
        |> Plug.Conn.delete_req_header("authorization")
        |> Plug.Conn.delete_req_header("x-wallet-address")
        |> post("/admin/ai/chat", %{
          "messages" => [%{"role" => "user", "content" => "hi"}]
        })

      assert json_response(conn, 401)["error"] == "wallet_required"
    end
  end
end
