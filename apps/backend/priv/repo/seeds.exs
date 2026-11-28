alias BlockchainApp.Currencies.Currency
alias BlockchainApp.Networks.Network
alias BlockchainApp.Repo

import Ecto.Query, only: [from: 2]

networks = [
  %{name: "TON", testnet: true},
  %{name: "Ethereum", testnet: true},
  %{name: "Bitcoin", testnet: false}
]

Repo.insert_all(Network, networks,
  on_conflict: {:replace, [:testnet]},
  conflict_target: :name
)

network_ids =
  Repo.all(from(n in Network, select: {n.name, n.id}))
  |> Map.new()

currencies = [
  %{
    symbol: "TON",
    name: "The Open Network",
    decimals: 9,
    contract_address: nil,
    network_id: Map.fetch!(network_ids, "TON"),
    is_active: true
  },
  %{
    symbol: "USDT",
    name: "Tether USD",
    decimals: 6,
    contract_address: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    network_id: Map.fetch!(network_ids, "Ethereum"),
    is_active: true
  },
  %{
    symbol: "MEME",
    name: "Meme Coin",
    decimals: 9,
    contract_address: nil,
    network_id: Map.fetch!(network_ids, "TON"),
    is_active: true
  }
]

Repo.insert_all(Currency, currencies,
  on_conflict: {:replace, [:name, :decimals, :contract_address, :network_id, :is_active]},
  conflict_target: :symbol
)

# Bootstrap admin users configured via :admin_wallets / ADMIN_WALLETS.
alias BlockchainApp.Admin.AdminUser
alias BlockchainApp.Admin.Permissions

for wallet <- Application.get_env(:blockchain_app, :admin_wallets, []) do
  %AdminUser{
    wallet_address: wallet,
    display_name: "Bootstrap admin",
    permissions: Permissions.full_mask()
  }
  |> AdminUser.changeset(%{})
  |> Repo.insert(on_conflict: :nothing, conflict_target: :wallet_address)
end

IO.puts("Seeded #{length(networks)} networks and #{length(currencies)} currencies.")
