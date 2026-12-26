defmodule BlockchainApp.Fixtures do
  @moduledoc """
  Functions for populating test data.
  """

  alias BlockchainApp.Auth.TonProofChallenge
  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Products.Product
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Repo
  alias BlockchainApp.Services.Service
  alias BlockchainApp.TransactionComments.TransactionComment
  alias BlockchainApp.Transactions.BlockchainTransaction
  alias BlockchainApp.Wallets.Wallet
  alias BlockchainApp.Widgets.Widget

  @ton_address "0:#{String.duplicate("ab", 32)}"
  @other_ton_address "0:#{String.duplicate("cd", 32)}"

  def ton_address, do: @ton_address
  def other_ton_address, do: @other_ton_address

  defp merge_attrs(defaults, attrs) do
    attrs = stringify_keys(attrs)
    Map.merge(stringify_keys(defaults), attrs)
  end

  defp stringify_keys(map) when is_map(map) do
    Map.new(map, fn
      {k, v} when is_atom(k) -> {Atom.to_string(k), v}
      {k, v} -> {k, v}
    end)
  end

  defp stringify_keys(list) when is_list(list) do
    list |> Map.new() |> stringify_keys()
  end

  def insert_network(attrs \\ %{}) do
    attrs = merge_attrs(%{name: "TON", testnet: true}, attrs)

    # Idempotent: network names are unique per environment, reuse an existing row
    case Repo.get_by(Network, name: attrs["name"], testnet: attrs["testnet"]) do
      %Network{} = network ->
        network

      nil ->
        %Network{}
        |> Network.changeset(attrs)
        |> Repo.insert!()
        |> Repo.reload!()
    end
  end

  def insert_currency(attrs \\ %{}) do
    {network, attrs} = take_assoc(attrs, :network, &insert_network/0)
    network_id = network.id

    defaults = %{
      "symbol" => "TON",
      "name" => "The Open Network",
      "decimals" => 9,
      "contract_address" => nil,
      "network_id" => network_id,
      "is_active" => true
    }

    attrs = merge_attrs(defaults, attrs)

    # Idempotent: currencies are unique per symbol and network
    case Repo.get_by(Currency, symbol: attrs["symbol"], network_id: network_id) do
      %Currency{} = currency ->
        currency

      nil ->
        %Currency{}
        |> Currency.changeset(attrs)
        |> Repo.insert!()
        |> Repo.reload!()
    end
  end

  def insert_wallet(attrs \\ %{}) do
    %Wallet{}
    |> Wallet.changeset(merge_attrs(%{"address" => ton_address()}, attrs))
    |> Repo.insert!()
  end

  def insert_project(attrs \\ %{}) do
    {network, attrs} = take_assoc(attrs, :network, &insert_network/0)

    {currency, attrs} =
      take_assoc(attrs, :currency, fn -> insert_currency(%{network: network}) end)

    defaults = %{
      "project_name" => "Test Project",
      "description" => "A test project",
      "currency_symbol" => currency.symbol,
      "wallet_address" => ton_address(),
      "network_id" => network.id,
      "merchant_url" => "https://merchant.example.com",
      "min_amount" => Decimal.new("1"),
      "max_amount" => Decimal.new("1000"),
      "finalization_time" => 1800,
      "current_amount" => Decimal.new("0"),
      "secret_key" => :crypto.strong_rand_bytes(32),
      "is_active" => true
    }

    attrs = merge_attrs(defaults, attrs)
    ensure_wallet(attrs["wallet_address"])

    %Project{}
    |> Project.changeset(attrs)
    |> Repo.insert!()
    |> Repo.reload!()
  end

  def insert_service(attrs \\ %{}) do
    {project, attrs} = take_assoc(attrs, :project, fn -> nil end)
    {network, attrs} = take_assoc(attrs, :network, &insert_network/0)

    {currency, attrs} =
      take_assoc(attrs, :currency, fn -> insert_currency(%{network: network}) end)

    defaults = %{
      "title" => "Test Service",
      "price" => Decimal.new("10"),
      "currency_symbol" => currency.symbol,
      "wallet_address" => ton_address(),
      "network_id" => network.id,
      "project_id" => project && project.id,
      "is_active" => true
    }

    attrs = merge_attrs(defaults, attrs)
    ensure_wallet(attrs["wallet_address"])

    %Service{}
    |> Service.changeset(attrs)
    |> Repo.insert!()
    |> Repo.reload!()
  end

  def insert_product(attrs \\ %{}) do
    {project, attrs} = take_assoc(attrs, :project, fn -> nil end)
    {network, attrs} = take_assoc(attrs, :network, &insert_network/0)

    {currency, attrs} =
      take_assoc(attrs, :currency, fn -> insert_currency(%{network: network}) end)

    defaults = %{
      "title" => "Test Product",
      "price" => Decimal.new("10"),
      "quantity" => 5,
      "currency_symbol" => currency.symbol,
      "wallet_address" => ton_address(),
      "network_id" => network.id,
      "project_id" => project && project.id,
      "is_active" => true
    }

    attrs = merge_attrs(defaults, attrs)
    ensure_wallet(attrs["wallet_address"])

    %Product{}
    |> Product.changeset(attrs)
    |> Repo.insert!()
    |> Repo.reload!()
  end

  def insert_widget(attrs \\ %{}) do
    {project, attrs} = take_assoc(attrs, :project, fn -> insert_project() end)

    defaults = %{
      "project_id" => project.id,
      "type" => "payment_link",
      "title" => "Test Widget",
      "is_active" => true
    }

    %Widget{}
    |> Widget.changeset(merge_attrs(defaults, attrs))
    |> Repo.insert!()
    |> Repo.reload!()
  end

  def transaction_attrs(project, attrs \\ %{}) do
    now = System.system_time(:second)

    defaults = %{
      "id" => "tx-#{System.unique_integer([:positive])}",
      "status" => "pending",
      "amount" => Decimal.new("10.5"),
      "currency_symbol" => project.currency_symbol,
      "event_timestamp" => now,
      "expiration_time" => DateTime.from_unix!(now + project.finalization_time, :second),
      "tx_hash" => "hash-#{System.unique_integer([:positive])}",
      "wallet_address" => project.wallet_address,
      "project_id" => project.id,
      "network_id" => project.network_id,
      "confirmations" => 0
    }

    merge_attrs(defaults, attrs)
  end

  def insert_transaction(project, attrs \\ %{}) do
    %BlockchainTransaction{}
    |> BlockchainTransaction.changeset(transaction_attrs(project, attrs))
    |> Repo.insert!()
    |> Repo.reload!()
  end

  def insert_comment(attrs \\ %{}) do
    defaults = %{
      "transaction_id" => "tx-#{System.unique_integer([:positive])}",
      "comment" => "Nice!",
      "user_name" => "Alice",
      "is_public" => true
    }

    %TransactionComment{}
    |> TransactionComment.changeset(merge_attrs(defaults, attrs))
    |> Repo.insert!()
  end

  def insert_proof_challenge(attrs \\ %{}) do
    defaults = %{
      "payload" => Base.encode16(:crypto.strong_rand_bytes(32), case: :lower),
      "expires_at" => DateTime.add(DateTime.utc_now(), 600, :second)
    }

    %TonProofChallenge{}
    |> TonProofChallenge.changeset(merge_attrs(defaults, attrs))
    |> Repo.insert!()
  end

  # Extracts an association passed under `key` (atom or string) from attrs.
  # Returns {value_or_nil, attrs_without_key}.
  defp take_assoc(attrs, key, default_fun) do
    attrs = stringify_keys(attrs)
    string_key = Atom.to_string(key)

    case Map.pop(attrs, string_key) do
      {nil, rest} ->
        case Map.pop(rest, key) do
          {nil, rest2} -> {default_fun.(), rest2}
          {value, rest2} -> {value, rest2}
        end

      {value, rest} ->
        {value, rest}
    end
  end

  defp ensure_wallet(nil), do: nil

  defp ensure_wallet(address) do
    unless Repo.get_by(Wallet, address: address) do
      insert_wallet(%{"address" => address})
    end

    :ok
  end
end
