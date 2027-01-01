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

# Optional override for the payer-facing pay app origin (defaults to
# "<domain>/pay"). Set PAY_URL when the dapp is served from another origin.
config :blockchain_app, :pay_url, System.get_env("PAY_URL")

# AI assistant settings (OpenAI-compatible endpoint). Env vars provide the
# defaults; the admin dashboard override file wins when present.
config :blockchain_app, :ai_base_url, System.get_env("AI_BASE_URL")
config :blockchain_app, :ai_api_key, System.get_env("AI_API_KEY")
config :blockchain_app, :ai_model, System.get_env("AI_MODEL")

# TON Proof validation settings
# 10 minutes in seconds
config :blockchain_app, :ton_proof_max_age, 600
# Expected domain for proof validation. In production this must match the
# domain declared by the tonconnect manifest served by the pay app
# (generated dynamically from the request Host by apps/pay/server.mjs).
# Defaults to the host of DOMAIN; overridable via TON_PROOF_DOMAIN or the
# admin dashboard (Settings → Platform).
config :blockchain_app,
       :ton_proof_domain,
       System.get_env("TON_PROOF_DOMAIN") || URI.parse(domain_url).host || "localhost"

# Enable/disable TON proof verification (set to "false" to disable)
ton_proof_enabled = if System.get_env("TON_PROOF_ENABLED") == "false", do: false, else: true
config :blockchain_app, :ton_proof_enabled, ton_proof_enabled

if ton_proof_enabled == false and config_env() == :prod do
  raise(
    "TON_PROOF_ENABLED=false is not allowed in production: wallet signature " <>
      "verification must stay enabled so the API never trusts x-wallet-address."
  )
end

unless ton_proof_enabled or config_env() in [:dev, :test] do
  IO.warn(
    "TON_PROOF_ENABLED=false: wallet signature verification is disabled and " <>
      "the API falls back to trusting the x-wallet-address header. " <>
      "This must never be set in production."
  )
end

# Bootstrap admin wallets (comma-separated). These addresses always resolve
# to the full permission mask, so the first admin can be granted without a
# database record.
if admin_wallets = System.get_env("ADMIN_WALLETS") do
  config :blockchain_app,
         :admin_wallets,
         admin_wallets
         |> String.split(",")
         |> Enum.map(&String.trim/1)
         |> Enum.reject(&(&1 == ""))
end

if System.get_env("MANUAL_WALLET_AUTH") do
  config :blockchain_app, :manual_wallet_auth, System.get_env("MANUAL_WALLET_AUTH") == "true"
end

if config_env() == :prod and
     Application.get_env(:blockchain_app, :manual_wallet_auth, false) == true do
  raise(
    "MANUAL_WALLET_AUTH=true is not allowed in production: it lets any " <>
      "caller claim a wallet address without a signature."
  )
end

# Allowed browser origins for credentialed CORS requests (comma-separated).
# Empty means "reflect any Origin" — acceptable only because the session
# cookie is SameSite=Lax; set this explicitly for cross-site deployments.
if cors_origins = System.get_env("CORS_ORIGINS") do
  config :blockchain_app,
         :cors_origins,
         cors_origins |> String.split(",") |> Enum.map(&String.trim/1) |> Enum.reject(&(&1 == ""))
end

# Session cookie SameSite policy: "Lax" (default) or "None" for cross-site
# dashboard/API deployments (requires HTTPS).
config :blockchain_app,
       :session_cookie_same_site,
       System.get_env("SESSION_COOKIE_SAMESITE") || "Lax"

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

  # Apply admin-saved platform settings (priv/platform_settings.json) so
  # dashboard-configured domain/pay URL/TON proof domain win over env values.
  platform_path = Path.join(:code.priv_dir(:blockchain_app), "platform_settings.json")

  if File.exists?(platform_path) do
    platform = platform_path |> File.read!() |> Jason.decode!()

    # Keys are always written by Admin.Platform; null clears the override
    # (pay_url falls back to "<domain>/pay", ton_proof_domain to the env value).
    if Map.has_key?(platform, "domain_url") do
      config :blockchain_app, :domain, url: platform["domain_url"]
    end

    if Map.has_key?(platform, "pay_url") do
      config :blockchain_app, :pay_url, platform["pay_url"]
    end

    platform_ton_domain = platform["ton_proof_domain"]

    if is_binary(platform_ton_domain) and platform_ton_domain != "" do
      config :blockchain_app, :ton_proof_domain, platform_ton_domain
    end
  end

  # Apply admin-saved AI settings (priv/ai_settings.json); env vars provide
  # the defaults below and the file wins when present.
  ai_path = Path.join(:code.priv_dir(:blockchain_app), "ai_settings.json")

  if File.exists?(ai_path) do
    ai = ai_path |> File.read!() |> Jason.decode!()

    if is_binary(ai["base_url"]) and ai["base_url"] != "" do
      config :blockchain_app, :ai_base_url, ai["base_url"]
    end

    if is_binary(ai["api_key"]) and ai["api_key"] != "" do
      config :blockchain_app, :ai_api_key, ai["api_key"]
    end

    if is_binary(ai["model"]) and ai["model"] != "" do
      config :blockchain_app, :ai_model, ai["model"]
    end

    if is_binary(ai["provider"]) and ai["provider"] != "" do
      config :blockchain_app, :ai_provider, ai["provider"]
    end

    if is_number(ai["temperature"]) do
      config :blockchain_app, :ai_temperature, ai["temperature"] * 1.0
    end

    if is_integer(ai["max_tokens"]) do
      config :blockchain_app, :ai_max_tokens, ai["max_tokens"]
    end

    if is_binary(ai["custom_instructions"]) and ai["custom_instructions"] != "" do
      config :blockchain_app, :ai_custom_instructions, ai["custom_instructions"]
    end

    if is_map(ai["extra_headers"]) do
      config :blockchain_app, :ai_extra_headers, ai["extra_headers"]
    end
  end
end
