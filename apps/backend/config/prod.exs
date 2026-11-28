import Config

config :logger, level: :info

# Use no /api prefix in production - endpoints are at root level
config :blockchain_app, api_prefix: ""

# Disable dev routes in production
config :blockchain_app, dev_routes: false

# Swoosh prod config
config :swoosh, api_client: Swoosh.ApiClient.Finch, finch_name: BlockchainApp.Finch
config :swoosh, local: false
