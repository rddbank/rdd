defmodule BlockchainAppWeb.Router do
  use BlockchainAppWeb, :router
  require Logger

  # Global OPTIONS handler - catch all OPTIONS requests
  defp handle_options_globally(conn, _opts) do
    if conn.method == "OPTIONS" do
      Logger.info("Global OPTIONS handler: #{conn.request_path}")

      conn
      |> BlockchainAppWeb.CORS.put_headers()
      |> send_resp(200, "")
      |> halt()
    else
      conn
    end
  end

  pipeline :api do
    plug :handle_options_globally
    plug :log_request
    plug :accepts, ["json"]
    plug :set_cors_headers
  end

  # Rate-limited pipelines for public unauthenticated endpoints.
  pipeline :rate_limited do
    plug BlockchainAppWeb.Plugs.RateLimit,
      bucket: :public,
      limit: 120,
      window_ms: 60_000
  end

  pipeline :rate_limited_strict do
    plug BlockchainAppWeb.Plugs.RateLimit,
      bucket: :public_write,
      limit: 20,
      window_ms: 60_000
  end

  # Permission pipelines: layered on top of :api via `pipe_through [:api, :perm_*]`.
  # The wallet is identified by the `x-wallet-address` header (fallback:
  # wallet_address/address params).
  pipeline :perm_projects_read do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:projects, :read}
  end

  pipeline :perm_projects_create do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:projects, :create}
  end

  pipeline :perm_projects_update do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:projects, :update}
  end

  pipeline :perm_projects_delete do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:projects, :delete}
  end

  pipeline :perm_services_read do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:services, :read}
  end

  pipeline :perm_services_create do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:services, :create}
  end

  pipeline :perm_services_update do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:services, :update}
  end

  pipeline :perm_services_delete do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:services, :delete}
  end

  pipeline :perm_products_read do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:products, :read}
  end

  pipeline :perm_products_create do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:products, :create}
  end

  pipeline :perm_products_update do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:products, :update}
  end

  pipeline :perm_products_delete do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:products, :delete}
  end

  pipeline :perm_transactions_read do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:transactions, :read}
  end

  pipeline :perm_settings_read do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:settings, :read}
  end

  pipeline :perm_settings_update do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:settings, :update}
  end

  pipeline :perm_users_read do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:users, :read}
  end

  pipeline :perm_users_create do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:users, :create}
  end

  pipeline :perm_users_update do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:users, :update}
  end

  pipeline :perm_users_delete do
    plug BlockchainAppWeb.Plugs.RequirePermission, permission: {:users, :delete}
  end

  # Log all requests for debugging
  defp log_request(conn, _opts) do
    Logger.info("API Request: #{conn.method} #{conn.request_path}")
    conn
  end

  # Custom CORS plug to avoid duplicate headers
  defp set_cors_headers(conn, _opts) do
    Logger.info("set_cors_headers called for: #{conn.method} #{conn.request_path}")

    BlockchainAppWeb.CORS.put_headers(conn)
  end

  api_prefix = Application.compile_env(:blockchain_app, :api_prefix, "")
  scope_path = if api_prefix == "", do: "/", else: api_prefix

  scope scope_path do
    pipe_through :api

    # Transaction endpoints (public merchant API)
    get "/transaction/:id/status", BlockchainAppWeb.TransactionController, :status
    get "/transaction/:id/log", BlockchainAppWeb.TransactionController, :log
    get "/transaction/:id/comments", BlockchainAppWeb.TransactionController, :get_comments
    get "/transaction/:id/redirect", BlockchainAppWeb.TransactionController, :redirect_to_status
    get "/transaction/:id/info", BlockchainAppWeb.TransactionController, :info
    get "/widgets", BlockchainAppWeb.TransactionController, :widget_redirect

    # Health check
    get "/health", BlockchainAppWeb.HealthController, :index

    # Reference data (needed by public forms/widgets)
    get "/networks", BlockchainAppWeb.ProjectsController, :list_networks
    get "/swaps", BlockchainAppWeb.RoutingController, :catalog

    get "/networks/:network_id/currencies",
        BlockchainAppWeb.ProjectsController,
        :list_currencies_by_network

    # Admin: current wallet's permission mask (open, returns zeros without wallet)
    scope "/admin" do
      get "/me", BlockchainAppWeb.AdminController, :me
      get "/password/status", BlockchainAppWeb.AdminPasswordController, :status

      # MCP JSON-RPC endpoint for AI clients; /testnet and /mainnet scope all
      # tools to a single network environment
      post "/mcp", BlockchainAppWeb.McpController, :invoke
      post "/mcp/testnet", BlockchainAppWeb.McpController, :invoke_testnet
      post "/mcp/mainnet", BlockchainAppWeb.McpController, :invoke_mainnet
    end

    scope "/admin" do
      pipe_through :perm_users_read
      get "/users", BlockchainAppWeb.AdminController, :index
    end

    scope "/admin" do
      pipe_through :perm_users_create
      post "/users", BlockchainAppWeb.AdminController, :create
    end

    scope "/admin" do
      pipe_through :perm_users_update
      patch "/users/:id", BlockchainAppWeb.AdminController, :update
      put "/users/:id", BlockchainAppWeb.AdminController, :update
    end

    scope "/admin" do
      pipe_through :perm_users_delete
      delete "/users/:id", BlockchainAppWeb.AdminController, :delete
    end

    scope "/admin/mcp-tokens" do
      pipe_through :perm_users_read
      get "/", BlockchainAppWeb.McpTokensController, :index
    end

    scope "/admin/mcp-tokens" do
      pipe_through :perm_users_create
      post "/", BlockchainAppWeb.McpTokensController, :create
    end

    scope "/admin/mcp-tokens" do
      pipe_through :perm_users_delete
      delete "/:id", BlockchainAppWeb.McpTokensController, :delete
    end

    scope "/admin/settings" do
      pipe_through :perm_settings_read
      get "/database", BlockchainAppWeb.AdminController, :show_database
      get "/platform", BlockchainAppWeb.AdminController, :show_platform
      get "/versions", BlockchainAppWeb.VersionsController, :index
      get "/ai", BlockchainAppWeb.AIController, :show_settings
      get "/ai/models", BlockchainAppWeb.AIController, :models
    end

    scope "/admin/settings" do
      pipe_through :perm_settings_update
      put "/database", BlockchainAppWeb.AdminController, :update_database
      patch "/database", BlockchainAppWeb.AdminController, :update_database
      post "/database/test", BlockchainAppWeb.AdminController, :test_database
      put "/platform", BlockchainAppWeb.AdminController, :update_platform
      patch "/platform", BlockchainAppWeb.AdminController, :update_platform
      put "/ai", BlockchainAppWeb.AIController, :update_settings
      patch "/ai", BlockchainAppWeb.AIController, :update_settings
      post "/ai/test", BlockchainAppWeb.AIController, :test
    end

    scope "/admin/ai" do
      pipe_through :rate_limited_strict
      post "/chat", BlockchainAppWeb.AIController, :chat
    end

    scope "/admin/widgets" do
      pipe_through :perm_projects_read
      get "/", BlockchainAppWeb.WidgetsController, :index
    end

    scope "/admin/widgets" do
      pipe_through :perm_projects_create
      post "/", BlockchainAppWeb.WidgetsController, :create
    end

    scope "/admin/widgets" do
      pipe_through :perm_projects_update
      patch "/:widget_uid", BlockchainAppWeb.WidgetsController, :update
      put "/:widget_uid", BlockchainAppWeb.WidgetsController, :update
    end

    scope "/admin/widgets" do
      pipe_through :perm_projects_delete
      delete "/:widget_uid", BlockchainAppWeb.WidgetsController, :delete
    end
  end

  # Auth endpoints: rate-limited but not write-strict (login attempts).
  scope scope_path do
    pipe_through [:api, :rate_limited]

    post "/ton-proof/payload", BlockchainAppWeb.TonProofController, :payload
    post "/ton-proof/verify", BlockchainAppWeb.TonProofController, :verify
    post "/wallet-session", BlockchainAppWeb.WalletSessionController, :create
    post "/wallet-session/logout", BlockchainAppWeb.WalletSessionController, :logout
  end

  # Admin password setup/login: strict rate limit (credential attempts).
  scope scope_path do
    pipe_through [:api, :rate_limited_strict]

    post "/admin/password/setup", BlockchainAppWeb.AdminPasswordController, :setup
    post "/admin/password/login", BlockchainAppWeb.AdminPasswordController, :login
  end

  # Public transaction writes: strict rate limit (creation + callbacks).
  scope scope_path do
    pipe_through [:api, :rate_limited_strict]

    post "/transaction", BlockchainAppWeb.TransactionController, :create
    post "/transaction/no_signature", BlockchainAppWeb.TransactionController, :create_no_signature
    post "/transaction/donation", BlockchainAppWeb.TransactionController, :create_donation
    post "/transaction/:id/select", BlockchainAppWeb.TransactionController, :select
    post "/transaction/:id/callback", BlockchainAppWeb.TransactionController, :send_callback
    post "/transactions/callbacks", BlockchainAppWeb.TransactionController, :send_callbacks
  end

  # Dashboard read endpoints
  scope scope_path do
    pipe_through [:api, :perm_projects_read]

    get "/projects/wallet/:address", BlockchainAppWeb.ProjectsController, :by_wallet
    get "/projects/:project_uid/stats", BlockchainAppWeb.ProjectsController, :stats
    get "/projects/:project_uid/routing", BlockchainAppWeb.RoutingController, :show
    post "/swap/quote", BlockchainAppWeb.RoutingController, :quote
  end

  scope scope_path do
    pipe_through [:api, :perm_transactions_read]

    get "/transactions", BlockchainAppWeb.TransactionController, :index
    post "/transactions", BlockchainAppWeb.TransactionController, :index
  end

  # Dashboard write endpoints
  scope scope_path do
    pipe_through [:api, :perm_projects_create]
    post "/projects", BlockchainAppWeb.ProjectsController, :create
  end

  scope scope_path do
    pipe_through [:api, :perm_projects_update]

    patch "/projects/:project_uid", BlockchainAppWeb.ProjectsController, :update
    put "/projects/:project_uid/settings", BlockchainAppWeb.ProjectsController, :update_settings
    patch "/projects/:project_uid/settings", BlockchainAppWeb.ProjectsController, :update_settings
    put "/projects/:project_uid/routing", BlockchainAppWeb.RoutingController, :update
    patch "/projects/:project_uid/routing", BlockchainAppWeb.RoutingController, :update
  end

  scope scope_path do
    pipe_through [:api, :perm_projects_delete]
    delete "/projects/:project_uid", BlockchainAppWeb.ProjectsController, :delete
  end

  # Wallet endpoints (dashboard recipient wallets)
  scope scope_path do
    pipe_through [:api, :perm_projects_read]
    get "/wallets", BlockchainAppWeb.WalletsController, :index
  end

  scope scope_path do
    pipe_through [:api, :perm_projects_create]
    post "/wallets", BlockchainAppWeb.WalletsController, :create
  end

  # Service endpoints (dev mode only)
  if Application.compile_env(:blockchain_app, :dev_routes) do
    scope scope_path do
      pipe_through [:api, :perm_services_read]

      get "/services", BlockchainAppWeb.ServicesController, :index
      get "/services/:service_uid", BlockchainAppWeb.ServicesController, :show

      get "/services/:service_uid/transactions",
          BlockchainAppWeb.ServicesController,
          :transactions
    end

    scope scope_path do
      pipe_through [:api, :perm_services_create]

      post "/services", BlockchainAppWeb.ServicesController, :create

      post "/services/:service_uid/transactions",
           BlockchainAppWeb.ServicesController,
           :create_transaction
    end

    scope scope_path do
      pipe_through [:api, :perm_services_update]
      patch "/services/:service_uid", BlockchainAppWeb.ServicesController, :update
    end

    scope scope_path do
      pipe_through [:api, :perm_services_delete]
      delete "/services/:service_uid", BlockchainAppWeb.ServicesController, :delete
    end
  end

  # Product endpoints (dev mode only)
  if Application.compile_env(:blockchain_app, :dev_routes) do
    scope scope_path do
      pipe_through [:api, :perm_products_read]

      get "/products", BlockchainAppWeb.ProductsController, :index
      get "/products/:product_uid", BlockchainAppWeb.ProductsController, :show

      get "/products/:product_uid/transactions",
          BlockchainAppWeb.ProductsController,
          :transactions
    end

    scope scope_path do
      pipe_through [:api, :perm_products_create]

      post "/products", BlockchainAppWeb.ProductsController, :create

      post "/products/:product_uid/transactions",
           BlockchainAppWeb.ProductsController,
           :create_transaction
    end

    scope scope_path do
      pipe_through [:api, :perm_products_update]
      patch "/products/:product_uid", BlockchainAppWeb.ProductsController, :update
    end

    scope scope_path do
      pipe_through [:api, :perm_products_delete]
      delete "/products/:product_uid", BlockchainAppWeb.ProductsController, :delete
    end
  end

  # Enable Swoosh mailbox preview in development
  if Application.compile_env(:blockchain_app, :dev_routes) do
    scope "/dev" do
      pipe_through [:fetch_session, :protect_from_forgery]

      forward "/mailbox", Plug.Swoosh.MailboxPreview
    end
  end
end
