import Config

# Configure your database
#
# The MIX_TEST_PARTITION environment variable can be used
# to provide built-in test partitioning in CI environment.
# Run `mix help test` for more information.
config :blockchain_app, BlockchainApp.Repo,
  username: System.get_env("DATABASE_USERNAME") || System.get_env("POSTGRES_USER") || "postgres",
  password:
    System.get_env("DATABASE_PASSWORD") || System.get_env("POSTGRES_PASSWORD") ||
      "postgres_password",
  hostname: System.get_env("DATABASE_HOST") || "localhost",
  database:
    System.get_env("TEST_DATABASE_NAME") ||
      "blockchain_test",
  pool: Ecto.Adapters.SQL.Sandbox,
  pool_size: System.schedulers_online() * 2

# We don't run a server during test. If one is required,
# you can enable the server option below.
config :blockchain_app, BlockchainAppWeb.Endpoint,
  http: [ip: {127, 0, 0, 1}, port: 4002],
  secret_key_base: "O2PZMG1QXu5zuTTcuUYg1rC8ev5V0fn+V0FJeadJoLKayAztntWO6wcSTX14vplP",
  server: false

# In test we don't send emails
config :blockchain_app, BlockchainApp.Mailer, adapter: Swoosh.Adapters.Test

# Use no /api prefix in tests (match production behavior)
config :blockchain_app, api_prefix: ""

# Enable dev routes in tests so service/product endpoints can be exercised
config :blockchain_app, dev_routes: true

# Test fixtures use unroutable loopback callback URLs on purpose.
config :blockchain_app, :url_guard_allow_private, true

# Test admin wallet: ConnCase sends it as x-wallet-address, granting full access
config :blockchain_app, :admin_wallets, [
  "UQTestAdminWallet0000000000000000000000000000000000000000"
]

# Disable swoosh api client as it is only required for production adapters
config :swoosh, :api_client, false

# Print only warnings and errors during test
config :logger, level: :warning

# Initialize plugs at runtime for faster test compilation
config :phoenix, :plug_init_mode, :runtime
