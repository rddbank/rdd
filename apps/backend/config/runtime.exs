import Config

ton_api_key =
  System.get_env("TON_API_KEY") ||
    if(config_env() == :prod, do: raise("TON_API_KEY is missing"), else: nil)

domain_url =
  System.get_env("DOMAIN") ||
    if(config_env() == :prod, do: raise("DOMAIN is missing"), else: "http://localhost:4000")

# TON API configuration - base URL will be determined dynamically based on network.testnet flag
config :blockchain_app, :ton, api_key: ton_api_key
config :blockchain_app, :ton_client, api_key: ton_api_key

config :blockchain_app, :domain, url: domain_url

# TON Proof validation settings
# 10 minutes in seconds
config :blockchain_app, :ton_proof_max_age, 600
# Expected domain for proof validation
# The TON Connect UI derives proof.domain from the manifest's `url`
# (currently https://rddbank.com), not from window.location — keep this in
# sync with the hosted tonconnect-manifest.json.
config :blockchain_app, :ton_proof_domain, System.get_env("TON_PROOF_DOMAIN") || "rddbank.com"
# Enable/disable TON proof verification (set to "false" to disable)
ton_proof_enabled = if System.get_env("TON_PROOF_ENABLED") == "false", do: false, else: true
config :blockchain_app, :ton_proof_enabled, ton_proof_enabled

# Bootstrap admin wallets (comma-separated). These addresses always resolve
# to the full permission mask, so the first admin can be granted without a
# database record.
if admin_wallets = System.get_env("ADMIN_WALLETS") do
  config :blockchain_app, :admin_wallets,
    admin_wallets
    |> String.split(",")
    |> Enum.map(&String.trim/1)
    |> Enum.reject(&(&1 == ""))
end

if System.get_env("PHX_SERVER") do
  config :blockchain_app, BlockchainAppWeb.Endpoint, server: true
end

if config_env() == :prod do
  database_url = System.get_env("DATABASE_URL") || raise "DATABASE_URL is missing"
  pool_size = System.get_env("POOL_SIZE") || raise "POOL_SIZE is missing"
  secret_key_base = System.get_env("SECRET_KEY_BASE") || raise "SECRET_KEY_BASE is missing"
  host = System.get_env("PHX_HOST") || raise "PHX_HOST is missing"
  port = System.get_env("PORT") || raise "PORT is missing"
  maybe_ipv6 = if System.get_env("ECTO_IPV6") in ~w(true 1), do: [:inet6], else: []

  config :blockchain_app, BlockchainApp.Repo,
    url: database_url,
    pool_size: String.to_integer(pool_size),
    socket_options: maybe_ipv6

  config :blockchain_app, BlockchainAppWeb.Endpoint,
    url: [host: host, port: 443, scheme: "https"],
    http: [ip: {0, 0, 0, 0}, port: String.to_integer(port)],
    secret_key_base: secret_key_base,
    force_ssl: [hsts: true, rewrite_on: [:x_forwarded_proto]]
end

# Apply admin-saved database overrides (priv/db_settings.json) last so they
# win over env-based config in every environment. runtime.exs does not
# support import_config, so the logic is inlined. Skipped in test so the
# suite always uses the test database.
unless config_env() == :test do
  settings_path = Path.join(:code.priv_dir(:blockchain_app), "db_settings.json")

  if File.exists?(settings_path) do
    settings = settings_path |> File.read!() |> Jason.decode!()

    config :blockchain_app, BlockchainApp.Repo,
      hostname: settings["hostname"],
      port: settings["port"],
      database: settings["database"],
      username: settings["username"],
      password: settings["password"],
      pool_size: settings["pool_size"]
  end
end
