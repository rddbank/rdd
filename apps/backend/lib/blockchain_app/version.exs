defmodule BlockchainApp.Version do
  @moduledoc """
  Reads the repository `VERSION.json` manifest (semver `current` plus the
  release history). Evaluated by `mix.exs` so the Mix project version and the
  runtime version API share one source of truth.
  """

  @path Path.expand("../../../../VERSION.json", __DIR__)
  @default "0.0.0"

  @doc "Current project version from `VERSION.json`, or `\"0.0.0\"` when unreadable."
  def current do
    case raw() do
      nil ->
        @default

      content ->
        case Regex.run(~r/"current"\s*:\s*"([^"]+)"/, content) do
          [_, version] -> version
          _ -> @default
        end
    end
  end

  @doc "Full parsed manifest, or `%{\"current\" => current/0}` when unreadable."
  def manifest do
    case raw() do
      nil ->
        %{"current" => current()}

      content ->
        case Jason.decode(content) do
          {:ok, data} when is_map(data) -> data
          _ -> %{"current" => current()}
        end
    end
  end

  defp raw do
    case File.read(@path) do
      {:ok, content} -> content
      _ -> nil
    end
  end
end
