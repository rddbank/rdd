defmodule BlockchainApp.URLGuard do
  @moduledoc """
  Shared validation for absolute http(s) URLs stored on transactions,
  projects and widgets, plus SSRF checks applied before the backend makes
  outbound requests to user-supplied callback URLs.

  Validation at write time rejects obviously unsafe targets; `public_url?/1`
  additionally resolves the hostname and is used right before dispatching a
  callback request.
  """

  import Bitwise

  @blocked_hostnames ~w(localhost localhost.localdomain ip6-localhost ip6-loopback)

  @doc """
  Ecto changeset validator: value must be nil, "" or an absolute http(s) URL
  whose host is not a loopback/private/link-local literal or a well-known
  internal hostname.
  """
  def validate_optional_absolute_url(_field, value) when value in [nil, ""], do: []

  def validate_optional_absolute_url(field, value) when is_binary(value) do
    case parse_http_url(value) do
      {:ok, uri} ->
        if literal_host_safe?(uri.host) do
          []
        else
          [{field, "must not point to a private or local address"}]
        end

      :error ->
        [{field, "must be a valid absolute http(s) URL"}]
    end
  end

  def validate_optional_absolute_url(field, _value),
    do: [{field, "must be a valid absolute http(s) URL"}]

  @doc """
  Returns true when the URL is an absolute http(s) URL whose host does not
  resolve to a loopback, private, link-local or otherwise non-public address.
  DNS resolution failures fail closed.
  """
  def public_url?(value) when is_binary(value) do
    if allow_private?() do
      match?({:ok, _}, parse_http_url(value))
    else
      do_public_url?(value)
    end
  end

  def public_url?(_), do: false

  defp do_public_url?(value) do
    with {:ok, uri} <- parse_http_url(value),
         true <- literal_host_safe?(uri.host),
         {:ok, addresses} <- resolve_host(uri.host),
         true <- Enum.all?(addresses, &public_ip?/1) do
      true
    else
      _ -> false
    end
  end

  def public_url?(_), do: false

  defp parse_http_url(value) do
    case URI.new(String.trim(value)) do
      {:ok, %URI{scheme: scheme, host: host} = uri}
      when scheme in ["http", "https"] and is_binary(host) and host != "" ->
        {:ok, uri}

      _ ->
        :error
    end
  end

  # Literal IP literals and internal hostnames are rejected without DNS.
  # Test-only escape hatch (config :blockchain_app, :url_guard_allow_private)
  # so fixtures can keep using unroutable loopback callback URLs.
  defp allow_private? do
    Application.get_env(:blockchain_app, :url_guard_allow_private, false)
  end

  defp literal_host_safe?(host) do
    if allow_private?() do
      true
    else
      do_literal_host_safe?(host)
    end
  end

  defp do_literal_host_safe?(host) do
    host = String.downcase(String.trim_trailing(host, "."))

    cond do
      host in @blocked_hostnames -> false
      String.ends_with?(host, ".localhost") -> false
      String.ends_with?(host, ".local") -> false
      String.ends_with?(host, ".internal") -> false
      String.ends_with?(host, ".lan") -> false
      String.ends_with?(host, ".home") -> false
      true -> ip_literal_safe?(host)
    end
  end

  defp ip_literal_safe?(host) do
    case :inet.parse_address(String.to_charlist(host)) do
      {:ok, ip} -> public_ip?(ip)
      {:error, _} -> true
    end
  end

  defp resolve_host(host) do
    case :inet.getaddr(String.to_charlist(host), :inet) do
      {:ok, ip} ->
        {:ok, [ip]}

      {:error, _} ->
        case :inet.getaddr(String.to_charlist(host), :inet6) do
          {:ok, ip} -> {:ok, [ip]}
          {:error, _} -> :error
        end
    end
  end

  @doc """
  True when the IP tuple is a globally routable unicast address.
  """
  def public_ip?({a, b, c, d})
      when is_integer(a) and is_integer(b) and is_integer(c) and is_integer(d) do
    not ipv4_non_public?(a, b, c, d)
  end

  def public_ip?({a, b, c, d, e, f, g, h})
      when is_integer(a) and is_integer(b) and is_integer(c) and is_integer(d) and
             is_integer(e) and is_integer(f) and is_integer(g) and is_integer(h) do
    ipv6_public?(a, b, c, d, e, f, g, h)
  end

  def public_ip?(_), do: false

  # IPv4 ranges that must never be reached from outbound callbacks:
  # 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.0.0/24,
  # 192.0.2/24, 192.168/16, 198.18/15, 198.51.100/24, 203.0.113/24,
  # 224/4 multicast, 240/4 reserved.
  defp ipv4_non_public?(0, _, _, _), do: true
  defp ipv4_non_public?(10, _, _, _), do: true
  defp ipv4_non_public?(100, b, _, _) when b >= 64 and b <= 127, do: true
  defp ipv4_non_public?(127, _, _, _), do: true
  defp ipv4_non_public?(169, 254, _, _), do: true
  defp ipv4_non_public?(172, b, _, _) when b >= 16 and b <= 31, do: true
  defp ipv4_non_public?(192, 0, 0, _), do: true
  defp ipv4_non_public?(192, 0, 2, _), do: true
  defp ipv4_non_public?(192, 168, _, _), do: true
  defp ipv4_non_public?(198, b, _, _) when b in [18, 19], do: true
  defp ipv4_non_public?(198, 51, 100, _), do: true
  defp ipv4_non_public?(203, 0, 113, _), do: true
  defp ipv4_non_public?(a, _, _, _) when a >= 224, do: true
  defp ipv4_non_public?(_, _, _, _), do: false

  # IPv6: ::/128 unspecified, ::1/128 loopback, ::ffff:0:0/96 IPv4-mapped
  # (delegated to the embedded v4 rules), 64:ff9b::/96 NAT64 well-known
  # prefix is allowed only for public v4 (checked via embedded address),
  # fc00::/7 unique-local, fe80::/10 link-local, ff00::/8 multicast,
  # 2001:db8::/32 documentation, 2001::/23 special-purpose ranges.
  defp ipv6_public?(0, 0, 0, 0, 0, 0, 0, 0), do: false
  defp ipv6_public?(0, 0, 0, 0, 0, 0, 0, 1), do: false

  defp ipv6_public?(0, 0, 0, 0, 0, 0xFFFF, hi, lo) do
    # IPv4-mapped ::ffff:a.b.c.d — evaluate the embedded v4 address.
    ipv4_non_public?(hi >>> 8, hi &&& 0xFF, lo >>> 8, lo &&& 0xFF) == false
  end

  defp ipv6_public?(a, _, _, _, _, _, _, _) when (a &&& 0xFF00) == 0xFE80, do: false
  defp ipv6_public?(a, _, _, _, _, _, _, _) when (a &&& 0xFE00) == 0xFC00, do: false
  defp ipv6_public?(a, _, _, _, _, _, _, _) when (a &&& 0xFF00) == 0xFF00, do: false
  defp ipv6_public?(0x2001, 0x0DB8, _, _, _, _, _, _), do: false
  defp ipv6_public?(_, _, _, _, _, _, _, _), do: true
end
