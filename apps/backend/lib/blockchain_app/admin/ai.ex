defmodule BlockchainApp.Admin.AI do
  @moduledoc """
  Runtime-editable AI assistant settings for any OpenAI-compatible provider:
  endpoint URL, API key, model, provider preset, sampling options, custom
  instructions and extra HTTP headers used by the admin chat.

  Effective config comes from the application env (`:ai_base_url`,
  `:ai_api_key`, `:ai_model`, ...), which `config/runtime.exs` seeds from env
  vars and then overlays `priv/ai_settings.json` on boot. Saving from the
  admin dashboard writes that file and updates the app env immediately.

  Field semantics on update: an absent key keeps the stored value, an empty
  string (or empty map for `extra_headers`) clears it. The API key and extra
  headers are write-only through the API: reads report `api_key_set` /
  `extra_headers` names instead of secret values.
  """

  require Logger

  @settings_path "ai_settings.json"

  @env_keys [
    provider: :ai_provider,
    base_url: :ai_base_url,
    api_key: :ai_api_key,
    model: :ai_model,
    temperature: :ai_temperature,
    max_tokens: :ai_max_tokens,
    custom_instructions: :ai_custom_instructions,
    extra_headers: :ai_extra_headers
  ]

  @max_custom_instructions 4000
  @max_headers 30
  @max_header_value 1000
  @header_name_regex ~r/^[A-Za-z0-9!#$%&'*+.^_`|~-]+$/
  # Hop-by-hop and framing headers the provider/client must control.
  @forbidden_headers MapSet.new(["content-length", "content-type", "host", "connection"])

  @doc "Current effective AI settings; secrets are never returned."
  def current_settings do
    %{
      provider: setting(:provider),
      base_url: setting(:base_url),
      model: setting(:model),
      api_key_set: setting(:api_key) not in [nil, ""],
      temperature: setting(:temperature),
      max_tokens: setting(:max_tokens),
      custom_instructions: setting(:custom_instructions),
      extra_headers: extra_headers_public(),
      configured: configured?(),
      source: if(override_file_exists?(), do: "override", else: "default")
    }
  end

  @doc """
  Validate and apply new AI settings.

  Accepts a map/keyword with any of :provider, :base_url, :api_key, :model,
  :temperature, :max_tokens, :custom_instructions, :extra_headers. Absent keys
  keep stored values; empty strings/maps clear them. Returns `{:ok, settings}`
  or `{:error, reason}`.
  """
  def update_settings(attrs) when is_map(attrs) or is_list(attrs) do
    attrs = normalize_keys(attrs)

    with {:ok, opts} <- build_opts(attrs),
         :ok <- persist(opts),
         :ok <- apply_runtime(opts) do
      {:ok, current_settings()}
    end
  end

  @doc "True when enough configuration exists to call the chat endpoint."
  def configured? do
    endpoint_configured?() and is_binary(setting(:model)) and setting(:model) != ""
  end

  @doc "True when a base URL exists — enough to list models or probe the endpoint."
  def endpoint_configured? do
    is_binary(setting(:base_url)) and setting(:base_url) != ""
  end

  @doc "Raw API key for outbound requests; nil when unset."
  def api_key, do: setting(:api_key)

  @doc false
  def setting_value(field) when is_atom(field), do: setting(field)

  @doc "Extra request headers as a map of lowercase name to value."
  def extra_headers do
    case setting(:extra_headers) do
      headers when is_map(headers) -> headers
      _ -> %{}
    end
  end

  defp normalize_keys(attrs) do
    attrs
    |> Map.new()
    |> Map.new(fn
      {key, value} when is_binary(key) -> {safe_atom(key), value}
      pair -> pair
    end)
  end

  defp safe_atom(key) do
    String.to_existing_atom(key)
  rescue
    ArgumentError -> key
  end

  # Each field resolves to :keep (absent), :clear (empty) or a validated value.
  defp build_opts(attrs) do
    with {:ok, provider} <- provider_opt(attrs),
         {:ok, base_url} <- url_opt(attrs, :base_url),
         {:ok, api_key} <- api_key_opt(attrs),
         {:ok, model} <- string_opt(attrs, :model, 200),
         {:ok, temperature} <- temperature_opt(attrs),
         {:ok, max_tokens} <- max_tokens_opt(attrs),
         {:ok, instructions} <- string_opt(attrs, :custom_instructions, @max_custom_instructions),
         {:ok, headers} <- headers_opt(attrs) do
      {:ok,
       %{
         provider: provider,
         base_url: base_url,
         api_key: api_key,
         model: model,
         temperature: temperature,
         max_tokens: max_tokens,
         custom_instructions: instructions,
         extra_headers: headers
       }}
    end
  end

  defp present?(attrs, key), do: Map.has_key?(attrs, key)

  defp provider_opt(attrs) do
    case fetch(attrs, :provider) do
      :keep ->
        {:ok, :keep}

      {:ok, value} when is_binary(value) ->
        trimmed = String.trim(value)

        cond do
          trimmed == "" -> {:ok, :clear}
          String.match?(trimmed, ~r/^[A-Za-z0-9_-]{1,64}$/) -> {:ok, trimmed}
          true -> {:error, {:invalid_field, :provider}}
        end

      _ ->
        {:error, {:invalid_field, :provider}}
    end
  end

  defp url_opt(attrs, key) do
    case fetch(attrs, key) do
      :keep ->
        {:ok, :keep}

      {:ok, value} when is_binary(value) ->
        trimmed = String.trim(value)

        cond do
          trimmed == "" -> {:ok, :clear}
          valid_absolute_url?(trimmed) -> {:ok, String.trim_trailing(trimmed, "/")}
          true -> {:error, {:invalid_url, key}}
        end

      _ ->
        {:error, {:invalid_url, key}}
    end
  end

  defp api_key_opt(attrs) do
    case fetch(attrs, :api_key) do
      :keep -> {:ok, :keep}
      {:ok, value} when is_binary(value) -> {:ok, empty_to_clear(String.trim(value))}
      {:ok, nil} -> {:ok, :clear}
      _ -> {:error, {:invalid_field, :api_key}}
    end
  end

  defp string_opt(attrs, key, max_len) do
    case fetch(attrs, key) do
      :keep ->
        {:ok, :keep}

      {:ok, value} when is_binary(value) ->
        trimmed = String.trim(value)

        cond do
          trimmed == "" -> {:ok, :clear}
          String.length(trimmed) <= max_len -> {:ok, trimmed}
          true -> {:error, {:invalid_field, key}}
        end

      {:ok, nil} ->
        {:ok, :clear}

      _ ->
        {:error, {:invalid_field, key}}
    end
  end

  defp temperature_opt(attrs) do
    case fetch(attrs, :temperature) do
      :keep ->
        {:ok, :keep}

      {:ok, nil} ->
        {:ok, :clear}

      {:ok, ""} ->
        {:ok, :clear}

      {:ok, value} when is_binary(value) ->
        case Float.parse(String.trim(value)) do
          {float, ""} -> temperature_value(float)
          _ -> {:error, {:invalid_field, :temperature}}
        end

      {:ok, value} when is_float(value) or is_integer(value) ->
        temperature_value(value * 1.0)

      _ ->
        {:error, {:invalid_field, :temperature}}
    end
  end

  defp temperature_value(value) when value >= 0 and value <= 2, do: {:ok, value}
  defp temperature_value(_), do: {:error, {:invalid_field, :temperature}}

  defp max_tokens_opt(attrs) do
    case fetch(attrs, :max_tokens) do
      :keep ->
        {:ok, :keep}

      {:ok, nil} ->
        {:ok, :clear}

      {:ok, ""} ->
        {:ok, :clear}

      {:ok, value} when is_integer(value) ->
        max_tokens_value(value)

      {:ok, value} when is_binary(value) ->
        case Integer.parse(String.trim(value)) do
          {int, ""} -> max_tokens_value(int)
          _ -> {:error, {:invalid_field, :max_tokens}}
        end

      _ ->
        {:error, {:invalid_field, :max_tokens}}
    end
  end

  defp max_tokens_value(value) when value >= 1 and value <= 1_000_000, do: {:ok, value}
  defp max_tokens_value(_), do: {:error, {:invalid_field, :max_tokens}}

  defp headers_opt(attrs) do
    case fetch(attrs, :extra_headers) do
      :keep ->
        {:ok, :keep}

      {:ok, nil} ->
        {:ok, :clear}

      {:ok, headers} when is_map(headers) ->
        headers =
          headers
          |> Enum.reject(fn {_k, v} -> v in [nil, ""] end)
          |> Map.new(fn {k, v} ->
            {to_string(k) |> String.trim(), to_string(v) |> String.trim()}
          end)

        cond do
          map_size(headers) == 0 ->
            {:ok, :clear}

          map_size(headers) > @max_headers ->
            {:error, {:invalid_field, :extra_headers}}

          true ->
            with :ok <- validate_headers(headers) do
              {:ok, headers}
            end
        end

      _ ->
        {:error, {:invalid_field, :extra_headers}}
    end
  end

  defp validate_headers(headers) do
    Enum.reduce_while(headers, :ok, fn {name, value}, :ok ->
      cond do
        name == "" or not String.match?(name, @header_name_regex) ->
          {:halt, {:error, {:invalid_field, :extra_headers}}}

        String.downcase(name) in @forbidden_headers ->
          {:halt, {:error, {:invalid_field, :extra_headers}}}

        String.contains?(value, ["\r", "\n"]) or String.length(value) > @max_header_value ->
          {:halt, {:error, {:invalid_field, :extra_headers}}}

        true ->
          {:cont, :ok}
      end
    end)
  end

  defp fetch(attrs, key) do
    if present?(attrs, key), do: {:ok, Map.get(attrs, key)}, else: :keep
  end

  defp empty_to_clear(""), do: :clear
  defp empty_to_clear(value), do: value

  defp valid_absolute_url?(value) do
    case URI.new(value) do
      {:ok, %URI{scheme: scheme, host: host}}
      when scheme in ["http", "https"] and is_binary(host) and host != "" ->
        true

      _ ->
        false
    end
  end

  # Stored file keys are snake_case strings matching the opt field names.
  @file_keys %{
    provider: "provider",
    base_url: "base_url",
    api_key: "api_key",
    model: "model",
    temperature: "temperature",
    max_tokens: "max_tokens",
    custom_instructions: "custom_instructions",
    extra_headers: "extra_headers"
  }

  defp persist(opts) do
    existing = read_settings_file()

    payload =
      Enum.reduce(@file_keys, existing, fn {field, file_key}, acc ->
        case Map.fetch!(opts, field) do
          :keep -> acc
          :clear -> Map.delete(acc, file_key)
          value -> Map.put(acc, file_key, file_value(field, value))
        end
      end)

    path = settings_path()
    File.mkdir_p!(Path.dirname(path))
    File.write!(path, Jason.encode!(payload, pretty: true))

    :ok
  rescue
    e ->
      Logger.error("Failed to persist AI settings: #{inspect(e)}")
      {:error, :persist_failed}
  end

  defp file_value(:extra_headers, headers), do: headers
  defp file_value(_field, value), do: value

  defp read_settings_file do
    case File.read(settings_path()) do
      {:ok, body} ->
        case Jason.decode(body) do
          {:ok, decoded} when is_map(decoded) -> decoded
          _ -> %{}
        end

      _ ->
        %{}
    end
  end

  defp apply_runtime(opts) do
    Enum.each(@env_keys, fn {field, env_key} ->
      case Map.fetch!(opts, field) do
        :keep -> :ok
        :clear -> Application.put_env(:blockchain_app, env_key, nil)
        value -> Application.put_env(:blockchain_app, env_key, runtime_value(field, value))
      end
    end)

    :ok
  end

  defp runtime_value(:extra_headers, headers), do: headers
  defp runtime_value(_field, value), do: value

  defp settings_path do
    Path.join(:code.priv_dir(:blockchain_app), @settings_path)
  end

  defp override_file_exists?, do: File.exists?(settings_path())

  # Reads app env first, then falls back to the persisted file (covers boots
  # where runtime.exs did not apply the file, e.g. tests writing it directly).
  defp setting(field) do
    env_key = Keyword.fetch!(@env_keys, field)

    case Application.get_env(:blockchain_app, env_key) do
      nil -> file_setting(field)
      value -> value
    end
  end

  defp file_setting(field) do
    file_key = Map.fetch!(@file_keys, field)

    case read_settings_file() do
      %{} = file -> normalize_file_value(field, Map.get(file, file_key))
      _ -> nil
    end
  end

  defp normalize_file_value(:temperature, value) when is_binary(value) do
    case Float.parse(value) do
      {float, ""} -> float
      _ -> value
    end
  end

  defp normalize_file_value(:max_tokens, value) when is_binary(value) do
    case Integer.parse(value) do
      {int, ""} -> int
      _ -> value
    end
  end

  defp normalize_file_value(_field, value), do: value

  # extra_headers are returned in full: the settings:read permission already
  # gates this endpoint and admins need to see/edit what they configured.
  defp extra_headers_public do
    case setting(:extra_headers) do
      headers when is_map(headers) -> headers
      _ -> %{}
    end
  end
end
