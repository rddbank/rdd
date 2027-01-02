defmodule BlockchainApp.Releases do
  @moduledoc """
  Runtime view of the release manifest.

  Prefers the `VERSION.json` bundled next to `priv/repo` in the release (and in
  the dev tree, where `mix.exs` keeps it in sync); falls back to the manifest
  embedded at compile time by `BlockchainApp.Version` when that module is
  loaded, and finally to the OTP application version.
  """

  alias BlockchainApp.Version

  @type release :: %{
          version: String.t(),
          date: String.t() | nil,
          title: String.t() | nil,
          url: String.t() | nil,
          changes: [{String.t(), String.t()}]
        }

  @type info :: %{current: String.t(), codename: String.t() | nil, releases: [release()]}

  @doc "Current version, codename and release history, newest first."
  @spec info() :: info()
  def info do
    manifest = file_manifest() || embedded_manifest()
    current = manifest["current"] || app_version()

    %{
      current: current,
      codename: manifest["codename"],
      releases:
        manifest
        |> Map.get("releases", [])
        |> List.wrap()
        |> Enum.filter(&is_map/1)
        |> Enum.map(&normalize_release/1)
        |> Enum.filter(&is_binary(&1.version))
        |> sort_releases(current)
    }
  end

  # `version.exs` is evaluated by `mix.exs`, so the module exists in dev and
  # test VMs but is not compiled into the OTP release.
  defp embedded_manifest do
    if Code.ensure_loaded?(Version) and function_exported?(Version, :manifest, 0) do
      Version.manifest()
    else
      %{}
    end
  end

  defp app_version do
    case Application.spec(:blockchain_app, :vsn) do
      vsn when is_binary(vsn) -> vsn
      vsn when is_list(vsn) -> List.to_string(vsn)
      _ -> "0.0.0"
    end
  end

  defp file_manifest do
    path = Path.join(:code.priv_dir(:blockchain_app), "repo/VERSION.json")

    with true <- File.exists?(path),
         {:ok, content} <- File.read(path),
         {:ok, data} when is_map(data) <- Jason.decode(content) do
      data
    else
      _ -> nil
    end
  end

  defp normalize_release(release) do
    %{
      version: release["version"],
      date: release["date"],
      title: release["title"],
      url: release["url"],
      changes: normalize_changes(release["changes"])
    }
  end

  defp normalize_changes(changes) when is_list(changes) do
    Enum.flat_map(changes, fn
      %{"type" => type, "text" => text} when is_binary(type) and is_binary(text) ->
        [{type, text}]

      _ ->
        []
    end)
  end

  defp normalize_changes(_), do: []

  # Newest first: `current` leads, then releases in manifest order, unknown versions last.
  defp sort_releases(releases, current) do
    {current_releases, rest} = Enum.split_with(releases, &(&1.version == current))
    current_releases ++ rest
  end
end
