defmodule BlockchainApp.Release do
  @moduledoc false

  @app :blockchain_app
  @migrations_path "priv/repo/migrations"
  @seeds_path "priv/repo/seeds.exs"

  def setup do
    Application.load(@app)
    {:ok, _} = Application.ensure_all_started(:ecto_sql)

    migrations = Application.app_dir(@app, @migrations_path)
    seeds = Application.app_dir(@app, @seeds_path)

    {:ok, _, _} =
      Ecto.Migrator.with_repo(BlockchainApp.Repo, fn repo ->
        Ecto.Migrator.run(repo, migrations, :up, all: true)
        Code.eval_file(seeds)
      end)
  end
end
