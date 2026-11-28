defmodule BlockchainApp.Widgets do
  @moduledoc """
  Payment widgets: embeddable payment entry points (payment link, pay
  button, paywall, subscription) bound to a project.
  """

  import Ecto.Query

  alias BlockchainApp.Repo
  alias BlockchainApp.Widgets.Widget

  def list_widgets(opts \\ []) do
    project_id = Keyword.get(opts, :project_id)
    wallet_address = Keyword.get(opts, :wallet_address)

    from(w in Widget,
      join: p in assoc(w, :project),
      where: w.project_id == p.id,
      order_by: [desc: w.created_at],
      preload: [project: p]
    )
    |> filter_by_project_id(project_id)
    |> filter_by_wallet(wallet_address)
    |> Repo.all()
  end

  defp filter_by_project_id(query, nil), do: query

  defp filter_by_project_id(query, project_id) when is_integer(project_id) do
    where(query, [w, p], w.project_id == ^project_id)
  end

  defp filter_by_project_id(query, project_id) when is_binary(project_id) do
    case Integer.parse(project_id) do
      {id, ""} -> where(query, [w, p], w.project_id == ^id)
      _ -> query
    end
  end

  defp filter_by_wallet(query, nil), do: query
  defp filter_by_wallet(query, ""), do: query

  defp filter_by_wallet(query, wallet_address) when is_binary(wallet_address) do
    where(query, [w, p], p.wallet_address == ^wallet_address)
  end

  def get_widget(id_or_uid) when is_integer(id_or_uid), do: Repo.get(Widget, id_or_uid)

  def get_widget(uid) when is_binary(uid) do
    Repo.get_by(Widget, widget_uid: uid) ||
      case Integer.parse(uid) do
        {id, ""} -> Repo.get(Widget, id)
        _ -> nil
      end
  end

  def get_widget_by_uid(uid), do: Repo.get_by(Widget, widget_uid: uid)

  def create_widget(attrs) do
    %Widget{}
    |> Widget.changeset(attrs)
    |> Repo.insert()
  end

  def update_widget(%Widget{} = widget, attrs) do
    widget
    |> Widget.changeset(attrs)
    |> Repo.update()
  end

  def delete_widget(%Widget{} = widget), do: Repo.delete(widget)
end
