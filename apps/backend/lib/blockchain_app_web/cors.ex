defmodule BlockchainAppWeb.CORS do
  @moduledoc """
  Shared CORS header logic for the endpoint-level OPTIONS handler and the
  router pipeline.

  When `:cors_origins` is configured (CORS_ORIGINS env, comma-separated), only
  listed origins are reflected. Otherwise the request `Origin` is reflected so
  credentialed cross-origin calls from the dashboard keep working; the session
  cookie is `SameSite=Lax`, so cross-site abuse is not possible.
  """

  import Plug.Conn

  @methods "GET, POST, PUT, PATCH, DELETE, OPTIONS"
  @headers "Content-Type, Accept, Authorization, x-wallet-address"

  def put_headers(conn) do
    conn
    |> put_resp_header("access-control-allow-origin", allowed_origin(conn))
    |> put_resp_header("access-control-allow-credentials", "true")
    |> put_resp_header("access-control-allow-methods", @methods)
    |> put_resp_header("access-control-allow-headers", @headers)
    |> put_resp_header("access-control-max-age", "86400")
  end

  defp allowed_origin(conn) do
    origin = conn |> get_req_header("origin") |> List.first()
    allowed = Application.get_env(:blockchain_app, :cors_origins, [])

    cond do
      is_nil(origin) or origin == "" ->
        "*"

      allowed == [] ->
        origin

      origin in allowed ->
        origin

      true ->
        "null"
    end
  end
end
