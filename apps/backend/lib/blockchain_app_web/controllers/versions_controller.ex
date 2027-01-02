defmodule BlockchainAppWeb.VersionsController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Releases

  # GET /admin/settings/versions
  def index(conn, _params) do
    %{current: current, codename: codename, releases: releases} = Releases.info()

    json(conn, %{
      status: "ok",
      current: current,
      codename: codename,
      app_version: to_string(Application.spec(:blockchain_app, :vsn) || ""),
      releases:
        Enum.map(releases, fn release ->
          %{
            version: release.version,
            date: release.date,
            title: release.title,
            url: release.url,
            changes: Enum.map(release.changes, fn {type, text} -> %{type: type, text: text} end)
          }
        end)
    })
  end
end
