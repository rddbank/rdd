defmodule BlockchainAppWeb.WidgetsController do
  use BlockchainAppWeb, :controller

  alias BlockchainApp.Repo
  alias BlockchainApp.Projects.Project
  alias BlockchainApp.Widgets
  alias BlockchainApp.Widgets.Widget

  # GET /admin/widgets?wallet_address=&project_id=
  def index(conn, params) do
    project_id = normalize_integer(params["project_id"])
    wallet_address = presence(params["wallet_address"])

    widgets =
      Widgets.list_widgets(
        project_id: project_id,
        wallet_address: wallet_address
      )

    json(conn, %{
      status: "ok",
      widgets: Enum.map(widgets, &serialize_widget/1)
    })
  end

  # POST /admin/widgets
  def create(conn, params) do
    with {:ok, project_id} <- fetch_project_id(params["project_id"]) do
      attrs = widget_attrs(params, project_id)

      case Widgets.create_widget(attrs) do
        {:ok, widget} ->
          conn
          |> put_status(201)
          |> json(%{status: "ok", widget: serialize_widget(widget)})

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
      {:error, :missing_project_id} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "missing_fields", missing: ["project_id"]})

      {:error, :project_not_found} ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "project_not_found"})

      {:error, :invalid_project_id} ->
        conn
        |> put_status(400)
        |> json(%{status: "error", error: "invalid_project_id"})
    end
  end

  # PATCH /admin/widgets/:widget_uid
  def update(conn, %{"widget_uid" => widget_uid} = params) do
    case Widgets.get_widget_by_uid(widget_uid) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "widget_not_found"})

      %Widget{} = widget ->
        attrs =
          [
            "type",
            "title",
            "description",
            "amount",
            "currency_symbol",
            "billing_period",
            "success_url",
            "failed_url",
            "callback_url",
            "content_url",
            "is_active"
          ]
          |> Enum.reduce(%{}, fn key, acc ->
            case Map.fetch(params, key) do
              {:ok, value} -> Map.put(acc, key, value)
              :error -> acc
            end
          end)

        case Widgets.update_widget(widget, attrs) do
          {:ok, updated} ->
            json(conn, %{status: "ok", widget: serialize_widget(updated)})

          {:error, changeset} ->
            conn
            |> put_status(422)
            |> json(%{
              status: "error",
              error: "validation_error",
              errors: translate_errors(changeset)
            })
        end
    end
  end

  # DELETE /admin/widgets/:widget_uid
  def delete(conn, %{"widget_uid" => widget_uid}) do
    case Widgets.get_widget_by_uid(widget_uid) do
      nil ->
        conn
        |> put_status(404)
        |> json(%{status: "error", error: "widget_not_found"})

      %Widget{} = widget ->
        case Widgets.delete_widget(widget) do
          {:ok, _} ->
            json(conn, %{status: "ok", message: "widget_deleted", widget_uid: widget_uid})

          {:error, changeset} ->
            conn
            |> put_status(422)
            |> json(%{
              status: "error",
              error: "deletion_failed",
              errors: translate_errors(changeset)
            })
        end
    end
  end

  defp widget_attrs(params, project_id) do
    [
      "type",
      "title",
      "description",
      "amount",
      "currency_symbol",
      "billing_period",
      "success_url",
      "failed_url",
      "callback_url",
      "content_url",
      "is_active"
    ]
    |> Enum.reduce(%{"project_id" => project_id}, fn key, acc ->
      case Map.fetch(params, key) do
        {:ok, value} -> Map.put(acc, key, value)
        :error -> acc
      end
    end)
  end

  defp fetch_project_id(value) when value in [nil, ""], do: {:error, :missing_project_id}

  defp fetch_project_id(value) when is_integer(value) do
    case Repo.get(Project, value) do
      %Project{} -> {:ok, value}
      nil -> {:error, :project_not_found}
    end
  end

  defp fetch_project_id(value) when is_binary(value) do
    case Integer.parse(String.trim(value)) do
      {id, ""} ->
        case Repo.get(Project, id) do
          %Project{} -> {:ok, id}
          nil -> {:error, :project_not_found}
        end

      _ ->
        {:error, :invalid_project_id}
    end
  end

  defp fetch_project_id(_), do: {:error, :invalid_project_id}

  defp normalize_integer(value) when is_integer(value), do: value

  defp normalize_integer(value) when is_binary(value) do
    case Integer.parse(String.trim(value)) do
      {id, ""} -> id
      _ -> nil
    end
  end

  defp normalize_integer(_), do: nil

  defp presence(value) when is_binary(value) do
    case String.trim(value) do
      "" -> nil
      trimmed -> trimmed
    end
  end

  defp presence(_), do: nil

  defp serialize_widget(%Widget{} = widget) do
    project =
      case widget.project do
        %Project{} = project -> project
        _ -> widget.project_id && Repo.get(Project, widget.project_id)
      end

    %{
      id: widget.id,
      widget_uid: widget.widget_uid,
      project_id: widget.project_id,
      project_name: project && project.project_name,
      project_wallet_address: project && project.wallet_address,
      project_currency_symbol: project && project.currency_symbol,
      type: widget.type,
      title: widget.title,
      description: widget.description,
      amount: widget.amount,
      currency_symbol: widget.currency_symbol,
      billing_period: widget.billing_period,
      success_url: widget.success_url,
      failed_url: widget.failed_url,
      callback_url: widget.callback_url,
      content_url: widget.content_url,
      is_active: widget.is_active,
      created_at: widget.created_at,
      updated_at: widget.updated_at,
      payment_url: payment_url(widget.widget_uid)
    }
  end

  defp payment_url(widget_uid) do
    domain =
      Application.get_env(:blockchain_app, :domain)
      |> Keyword.fetch!(:url)
      |> String.trim_trailing("/")

    "#{domain}/api/widgets?widget=#{widget_uid}"
  end

  defp translate_errors(changeset) do
    Ecto.Changeset.traverse_errors(changeset, fn {msg, opts} ->
      Enum.reduce(opts, msg, fn {key, value}, acc ->
        String.replace(acc, "%{#{key}}", to_string(value))
      end)
    end)
  end
end
