defmodule BlockchainAppWeb.Plugs.RateLimit do
  @moduledoc """
  Fixed-window per-IP rate limiter backed by ETS, intended for public
  unauthenticated endpoints (ton-proof, wallet sessions, transaction
  creation).

  Options: `:bucket` (atom, default `:default`), `:limit` (requests per
  window, default 60), `:window_ms` (default 60_000).
  """

  import Plug.Conn

  @table :blockchain_app_rate_limit
  @cleanup_every 64

  def init(opts), do: opts

  def call(conn, opts) do
    ensure_table()

    limit = Keyword.get(opts, :limit, 60)
    window_ms = Keyword.get(opts, :window_ms, 60_000)
    bucket = Keyword.get(opts, :bucket, :default)

    window_id = div(System.monotonic_time(:millisecond), window_ms)
    key = {bucket, client_ip(conn), window_id}

    count = :ets.update_counter(@table, key, {2, 1}, {key, 0})
    maybe_cleanup(window_id)

    if count > limit do
      conn
      |> put_resp_content_type("application/json")
      |> put_resp_header("retry-after", Integer.to_string(div(window_ms, 1000)))
      |> send_resp(
        429,
        Jason.encode!(%{status: "error", error: "rate_limited"})
      )
      |> halt()
    else
      conn
    end
  end

  defp ensure_table do
    case :ets.whereis(@table) do
      :undefined ->
        try do
          :ets.new(@table, [
            :named_table,
            :public,
            :set,
            read_concurrency: true,
            write_concurrency: true
          ])
        rescue
          ArgumentError -> @table
        end

      _ ->
        :ok
    end
  end

  # Probabilistic sweep of counters from older windows so the table does not
  # grow unboundedly.
  defp maybe_cleanup(window_id) do
    if :rand.uniform(@cleanup_every) == 1 do
      :ets.select_delete(@table, [{{{:_, :_, :"$1"}, :_}, [{:<, :"$1", window_id}], [true]}])
    end
  end

  defp client_ip(conn) do
    case get_req_header(conn, "x-forwarded-for") do
      [xff | _] ->
        xff |> String.split(",") |> List.first() |> String.trim()

      [] ->
        conn.remote_ip |> :inet.ntoa() |> to_string()
    end
  end
end
