defmodule BlockchainAppWeb.RoutingController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Permissions
  alias BlockchainApp.Auth.WalletSession
  alias BlockchainApp.Currencies.Currency
  alias BlockchainApp.Networks.Network
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Repo
  alias BlockchainApp.Swaps
  alias BlockchainApp.Ton.Address

  @max_list 50
  @max_payouts 10
  @max_wallet_length 200
  @max_provider_length 100
  @max_pay_router_networks 20

  # GET /swaps - venue catalog: per-network DEX lists, cross-chain routers and
  # venue kinds. Public reference data, same role as /networks.
  def catalog(conn, _params) do
    json(conn, %{status: "ok"} |> Map.merge(Swaps.catalog()))
  end

  # GET /projects/:project_uid/routing - stored swap routing configuration.
  def show(conn, %{"project_uid" => project_uid}) do
    with %Project{} = project <- Repo.get_by(Project, project_uid: project_uid),
         :ok <- authorize_project_access(conn, project) do
      json(conn, %{
        status: "ok",
        project_uid: project.project_uid,
        routing: normalize_settings(project.routing_settings || %{}, project)
      })
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      reason ->
        render_auth_error(conn, reason)
    end
  end

  # PUT|PATCH /projects/:project_uid/routing - persist the routing settings
  # (accepted/payout pairs, payout wallets, disabled venues per network).
  def update(conn, %{"project_uid" => project_uid} = params) do
    with %Project{} = project <- Repo.get_by(Project, project_uid: project_uid),
         :ok <- authorize_project_access(conn, project),
         {:ok, settings} <- validate_settings(params) do
      changeset = Project.changeset(project, %{routing_settings: settings})

      case Repo.update(changeset) do
        {:ok, updated} ->
          json(conn, %{
            status: "ok",
            project_uid: updated.project_uid,
            routing: normalize_settings(updated.routing_settings || %{}, updated)
          })

        {:error, changeset} ->
          conn
          |> put_status(422)
          |> json(%{
            status: "error",
            error: "validation_error",
            errors: translate_errors(changeset)
          })
      end
    else
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      {:error, reason} ->
        conn
        |> put_status(422)
        |> json(%{status: "error", error: "invalid_routing_settings", detail: reason})

      reason ->
        render_auth_error(conn, reason)
    end
  end

  # POST /swap/quote - resolve a swap route into per-hop quotes. The client
  # supplies USD rates (e.g. from CoinGecko); the server validates the amount,
  # commission and venue availability and returns the deterministic provider
  # for every hop.
  def quote(conn, params) do
    if is_binary(params["from"]) and is_binary(params["to"]) do
      perform_quote(conn, params)
    else
      conn
      |> put_status(400)
      |> json(%{status: "error", error: "missing_fields"})
    end
  end

  defp perform_quote(conn, params) do
    with {:ok, from} <- fetch_pair(params["from"]),
         {:ok, to} <- fetch_pair(params["to"]),
         {:ok, vias} <- fetch_via_pairs(params["via"]),
         {:ok, amount} <- parse_amount(params["amount"]),
         {:ok, commission} <- parse_commission(params["commission"]),
         {:ok, venue_params} <- parse_venue_params(params["venue_params"]),
         {:ok, rates} <- parse_rates(params["rates"]),
         {:ok, disabled} <- fetch_disabled_swaps(params["project_uid"]) do
      pairs = [from | vias] ++ [to]
      hops = build_hops(pairs, amount, commission, rates, disabled, venue_params)

      all_ok = hops != [] and Enum.all?(hops, & &1.ok)
      final = List.last(hops)

      json(conn, %{
        status: "ok",
        all_ok: all_ok,
        hops: Enum.map(hops, &serialize_hop/1),
        final_amount: if(all_ok, do: final.amount_out),
        final_symbol: to.symbol
      })
    else
      {:error, :missing_fields} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "missing_fields"})

      {:error, {:unknown_pair, key}} ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "unknown_pair", pair: key})

      {:error, reason} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "invalid_request", detail: inspect(reason)})
    end
  end

  # --- helpers ---------------------------------------------------------------

  defp normalize_settings(settings, _project) when is_map(settings) do
    %{
      "payouts" => string_list(settings["payouts"]),
      "accepted" => string_list(settings["accepted"]),
      "payoutWallets" => string_map(settings["payoutWallets"], @max_wallet_length),
      "disabledSwaps" => filter_disabled_swaps(settings["disabledSwaps"]),
      "venueParams" => normalize_venue_params(settings["venueParams"]),
      "payRouter" => normalize_pay_router(settings["payRouter"])
    }
  end

  defp normalize_settings(_, project), do: normalize_settings(%{}, project)

  # Drop disabled venue names the catalog does not know for that network
  # (per-network DEXes plus the chain-agnostic cross-chain routers).
  defp filter_disabled_swaps(map) when not is_map(map), do: %{}

  defp filter_disabled_swaps(map) when is_map(map) do
    map
    |> Enum.flat_map(fn {network_id, providers} ->
      with {id, ""} <- Integer.parse(to_string(network_id)),
           %Network{} = network <- Repo.get(Network, id),
           providers when is_list(providers) <- providers do
        allowed = Swaps.swaps_for_network(network) ++ Swaps.cross_swaps()

        clean =
          providers
          |> Enum.filter(&(&1 in allowed))
          |> Enum.uniq()

        if clean == [], do: [], else: [{to_string(id), clean}]
      else
        _ -> []
      end
    end)
    |> Map.new()
  end

  # Per-venue parameters (fee %, TVL) keyed by scope: a network id for
  # chain venues or "cross" for the chain-agnostic routers. Unknown scopes
  # and venues are dropped; fee is bounded to 0..100 and tvl to >= 0.
  # Per-network payment-router contracts keyed by lowercase network name
  # (e.g. "ton"). Each entry is a flat string map consumed verbatim by the
  # pay page: `address` is the router contract, `merchant` the swap
  # recipient (defaults to the transaction wallet), `askWallet` the
  # output-token wallet on the venue (null => native output), `minOut`
  # slippage protection in output units and `amount`/`deadline` optional
  # overrides for the attached value and swap expiry.
  defp normalize_pay_router(map) when is_map(map) do
    map
    |> Enum.flat_map(fn {network, cfg} ->
      with true <- is_binary(network) and byte_size(network) <= 32,
           true <- Regex.match?(~r/^[a-z0-9_-]+$/i, network),
           cfg when is_map(cfg) <- cfg do
        clean =
          cfg
          |> Enum.flat_map(fn {key, value} ->
            if is_binary(key) and is_binary(value) and byte_size(key) <= 32 and
                 byte_size(value) <= @max_wallet_length do
              [{String.downcase(key), value}]
            else
              []
            end
          end)
          |> Map.new()

        if clean == %{}, do: [], else: [{String.downcase(network), clean}]
      else
        _ -> []
      end
    end)
    |> Enum.take(@max_pay_router_networks)
    |> Map.new()
  end

  defp normalize_pay_router(_), do: %{}

  defp normalize_venue_params(map) when is_map(map) do
    map
    |> Enum.flat_map(fn {scope, providers} ->
      with scope_key when is_binary(scope_key) <- venue_scope_key(scope),
           providers when is_map(providers) <- providers,
           allowed when is_list(allowed) <- venue_scope_providers(scope_key) do
        clean =
          providers
          |> Enum.flat_map(fn {provider, params} ->
            with true <- provider in allowed,
                 params when is_map(params) <- params do
              entry =
                %{}
                |> put_bounded_number(:fee, params["fee"] || params[:fee], 0, 100)
                |> put_bounded_number(:tvl, params["tvl"] || params[:tvl], 0, nil)

              if entry == %{}, do: [], else: [{provider, entry}]
            else
              _ -> []
            end
          end)
          |> Map.new()

        if clean == %{}, do: [], else: [{scope_key, clean}]
      else
        _ -> []
      end
    end)
    |> Enum.take(@max_list)
    |> Map.new()
  end

  defp normalize_venue_params(_), do: %{}

  defp venue_scope_key("cross"), do: "cross"

  defp venue_scope_key(key) do
    case Integer.parse(to_string(key)) do
      {id, ""} ->
        if Repo.get(Network, id), do: to_string(id), else: nil

      _ ->
        nil
    end
  end

  defp venue_scope_providers("cross"), do: Swaps.cross_swaps()

  defp venue_scope_providers(scope_key) do
    case Integer.parse(scope_key) do
      {id, ""} ->
        case Repo.get(Network, id) do
          %Network{} = network -> Swaps.swaps_for_network(network)
          _ -> []
        end

      _ ->
        []
    end
  end

  defp put_bounded_number(map, _key, value, _min, _max)
       when not is_number(value),
       do: map

  defp put_bounded_number(map, key, value, min, max) do
    value = value * 1.0

    if value >= min and (is_nil(max) or value <= max) do
      Map.put(map, key, value)
    else
      map
    end
  end

  defp string_list(list) when is_list(list),
    do: list |> Enum.filter(&is_binary/1) |> Enum.take(@max_list)

  defp string_list(_), do: []

  defp string_map(map, max_length) when is_map(map) do
    map
    |> Enum.filter(fn {k, v} -> is_binary(k) and is_binary(v) and byte_size(v) <= max_length end)
    |> Enum.take(@max_list)
    |> Map.new()
  end

  defp string_map(_, _), do: %{}

  defp disabled_swaps_map(map) when is_map(map) do
    map
    |> Enum.flat_map(fn {network_id, providers} ->
      with true <- is_binary(network_id) or is_integer(network_id),
           providers when is_list(providers) <- providers do
        clean =
          providers
          |> Enum.filter(&is_binary/1)
          |> Enum.map(&String.slice(&1, 0, @max_provider_length))
          |> Enum.uniq()
          |> Enum.take(@max_list)

        if clean == [], do: [], else: [{to_string(network_id), clean}]
      else
        _ -> []
      end
    end)
    |> Map.new()
  end

  defp disabled_swaps_map(_), do: %{}

  defp validate_settings(params) do
    source = params["routing"] || params

    payouts = source["payouts"]
    accepted = source["accepted"]
    payout_wallets = source["payoutWallets"]
    disabled_swaps = source["disabledSwaps"]
    venue_params = source["venueParams"]
    pay_router = source["payRouter"]

    cond do
      not is_list(payouts) or length(payouts) > @max_payouts or
          not Enum.all?(payouts, &is_binary/1) ->
        {:error, "payouts must be a list of at most #{@max_payouts} pair keys"}

      not is_list(accepted) or length(accepted) > @max_list or
          not Enum.all?(accepted, &is_binary/1) ->
        {:error, "accepted must be a list of pair keys"}

      not is_nil(payout_wallets) and not is_map(payout_wallets) ->
        {:error, "payoutWallets must be an object"}

      not is_nil(disabled_swaps) and not is_map(disabled_swaps) ->
        {:error, "disabledSwaps must be an object"}

      not is_nil(venue_params) and not is_map(venue_params) ->
        {:error, "venueParams must be an object"}

      not is_nil(pay_router) and not is_map(pay_router) ->
        {:error, "payRouter must be an object"}

      true ->
        {:ok,
         %{
           "payouts" => payouts,
           "accepted" => accepted,
           "payoutWallets" => payout_wallets || %{},
           "disabledSwaps" => disabled_swaps || %{},
           "venueParams" => normalize_venue_params(venue_params),
           "payRouter" => normalize_pay_router(pay_router)
         }}
    end
  end

  defp fetch_pair(key) when is_binary(key) do
    case String.split(key, "@") do
      [symbol, network_id_str] ->
        with {network_id, ""} <- Integer.parse(network_id_str),
             %Currency{} = currency <-
               Repo.get_by(Currency, symbol: symbol, network_id: network_id, is_active: true),
             %Network{} = network <- Repo.get(Network, network_id) do
          {:ok, serialize_pair(currency, network)}
        else
          _ -> {:error, {:unknown_pair, key}}
        end

      _ ->
        {:error, {:unknown_pair, key}}
    end
  end

  defp fetch_pair(_), do: {:error, {:unknown_pair, nil}}

  defp fetch_via_pairs(nil), do: {:ok, []}
  defp fetch_via_pairs([]), do: {:ok, []}

  defp fetch_via_pairs(vias) when is_list(vias) do
    vias
    |> Enum.reduce_while({:ok, []}, fn key, {:ok, acc} ->
      case fetch_pair(key) do
        {:ok, pair} -> {:cont, {:ok, [pair | acc]}}
        {:error, reason} -> {:halt, {:error, reason}}
      end
    end)
    |> case do
      {:ok, pairs} -> {:ok, Enum.reverse(pairs)}
      {:error, reason} -> {:error, reason}
    end
  end

  defp fetch_via_pairs(_), do: {:error, :invalid_via}

  defp serialize_pair(%Currency{} = currency, %Network{} = network) do
    %{
      key: "#{currency.symbol}@#{network.id}",
      symbol: currency.symbol,
      name: currency.name,
      network_id: network.id,
      network_name: network.name
    }
  end

  defp parse_amount(value) when is_binary(value) do
    case Float.parse(value) do
      {amount, ""} when amount > 0 -> {:ok, amount}
      _ -> {:error, :invalid_amount}
    end
  end

  defp parse_amount(value) when is_number(value) and value > 0, do: {:ok, value * 1.0}
  defp parse_amount(_), do: {:error, :invalid_amount}

  defp parse_commission(nil), do: {:ok, 0.0}

  defp parse_commission(value) when is_binary(value) do
    case Float.parse(value) do
      {commission, ""} when commission >= 0 and commission <= 100 ->
        {:ok, commission}

      _ ->
        {:error, :invalid_commission}
    end
  end

  defp parse_commission(value) when is_number(value) and value >= 0 and value <= 100,
    do: {:ok, value * 1.0}

  defp parse_commission(_), do: {:error, :invalid_commission}

  # Optional per-venue fee/TVL settings for the quote; absent or malformed
  # values fall back to the flat commission parameter.
  defp parse_venue_params(value) when is_map(value),
    do: {:ok, normalize_venue_params(value)}

  defp parse_venue_params(_), do: {:ok, nil}

  defp parse_rates(rates) when is_map(rates) do
    clean =
      rates
      |> Enum.flat_map(fn
        {symbol, value} when is_binary(symbol) and is_number(value) ->
          [{symbol, value * 1.0}]

        _ ->
          []
      end)
      |> Map.new()

    {:ok, clean}
  end

  defp parse_rates(_), do: {:error, :invalid_rates}

  defp fetch_disabled_swaps(nil), do: {:ok, %{}}
  defp fetch_disabled_swaps(""), do: {:ok, %{}}

  defp fetch_disabled_swaps(project_uid) when is_binary(project_uid) do
    case Repo.get_by(Project, project_uid: project_uid) do
      %Project{routing_settings: settings} when is_map(settings) ->
        {:ok, disabled_swaps_map(settings["disabledSwaps"])}

      _ ->
        {:ok, %{}}
    end
  end

  defp fetch_disabled_swaps(_), do: {:ok, %{}}

  # Mirrors `networkSwapsOn`/`canSwap` in SimulationCard.jsx: a network
  # supports swaps while at least one of its venues is enabled, and a hop is
  # possible when the deterministic provider on the destination side is on.
  defp network_swaps_on?(pair, disabled) do
    providers = Swaps.swaps_for_network(%{name: pair.network_name})

    if providers == [] do
      true
    else
      off = Map.get(disabled, to_string(pair.network_id), [])
      Enum.any?(providers, &(&1 not in off))
    end
  end

  defp hop_allowed?(from, to, disabled) do
    cond do
      from.key == to.key ->
        true

      not network_swaps_on?(from, disabled) or not network_swaps_on?(to, disabled) ->
        false

      true ->
        providers = Swaps.providers_for_hop(from, to)
        provider = Swaps.hop_provider(from.key, to.key, providers)
        off = Map.get(disabled, to_string(to.network_id), [])
        is_nil(provider) or provider not in off
    end
  end

  defp build_hops(pairs, amount, commission, rates, disabled, venue_params) do
    {hops, _current} =
      pairs
      |> Enum.chunk_every(2, 1, :discard)
      |> Enum.with_index()
      |> Enum.map_reduce(amount, fn {[from, to], index}, current ->
        rate_from = Map.get(rates, from.symbol)
        rate_to = Map.get(rates, to.symbol)
        provider = hop_provider(from, to)

        ok? =
          hop_allowed?(from, to, disabled) and is_number(rate_from) and
            is_number(rate_to) and rate_to > 0

        if ok? do
          usd_in = current * rate_from
          fee_pct = hop_fee_pct(from, to, provider, venue_params, commission)
          commission_usd = usd_in * fee_pct / 100
          amount_out = (usd_in - commission_usd) / rate_to

          {%{
             id: index,
             from: from,
             to: to,
             ok: true,
             provider: provider,
             provider_kind: provider && Swaps.venue_kind(provider),
             rate: rate_from / rate_to,
             amount_in: current,
             commission_usd: commission_usd,
             amount_out: amount_out
           }, amount_out}
        else
          {%{id: index, from: from, to: to, ok: false, provider: provider}, current}
        end
      end)

    hops
  end

  # The venue's configured fee (%) wins when the client sends venue_params;
  # the flat commission stays as the fallback for older clients.
  defp hop_fee_pct(_from, _to, _provider, nil, commission), do: commission

  defp hop_fee_pct(from, to, provider, venue_params, _commission) do
    scope =
      if Swaps.cross_network?(from, to),
        do: "cross",
        else: to_string(to.network_id)

    with providers when is_map(providers) <- Map.get(venue_params, scope),
         entry when is_map(entry) <- provider && Map.get(providers, provider) do
      Map.get(entry, :fee, 0) || 0
    else
      _ -> 0
    end
  end

  defp hop_provider(from, to) do
    providers = Swaps.providers_for_hop(from, to)
    Swaps.hop_provider(from.key, to.key, providers)
  end

  defp serialize_hop(hop) do
    %{
      id: hop.id,
      from: hop.from,
      to: hop.to,
      ok: hop.ok,
      provider: hop[:provider],
      provider_kind: hop[:provider_kind],
      rate: hop[:rate],
      amount_in: hop[:amount_in],
      commission_usd: hop[:commission_usd],
      amount_out: hop[:amount_out]
    }
  end

  # Non-admin callers may only touch projects owned by their own verified
  # wallet; admins (full mask) may manage any project.
  defp authorize_project_access(conn, %Project{wallet_address: owner}) do
    case WalletSession.wallet_address(conn) do
      nil ->
        :wallet_required

      caller ->
        if Permissions.admin?(Admin.permissions_for(caller)) or
             Address.equal?(caller, owner) do
          :ok
        else
          :wallet_not_authorized
        end
    end
  end

  defp render_auth_error(conn, :wallet_required) do
    conn
    |> put_status(401)
    |> json(%{status: "error", error: "wallet_required"})
  end

  defp render_auth_error(conn, :wallet_not_authorized) do
    conn
    |> put_status(403)
    |> json(%{status: "error", error: "wallet_not_authorized"})
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end
end
