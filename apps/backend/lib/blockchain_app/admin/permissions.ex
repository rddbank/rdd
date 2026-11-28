defmodule BlockchainApp.Admin.Permissions do
  @moduledoc """
  Bitmask permission model for dashboard admin users.

  Each resource gets 4 bits (read, create, update, delete). The `admin` bit
  grants every permission. Wallets listed in the `:admin_wallets` app env
  always resolve to the full mask.
  """

  import Bitwise

  @resources [:projects, :services, :products, :transactions, :settings, :users]
  @actions [:read, :create, :update, :delete]
  @admin_bit_position 24

  def resources, do: @resources
  def actions, do: @actions
  def admin_bit_position, do: @admin_bit_position

  @doc "Bit position index for a resource/action pair, or nil if unknown."
  def bit_index(resource, action) do
    with r when is_integer(r) <- Enum.find_index(@resources, &(&1 == resource)),
         a when is_integer(a) <- Enum.find_index(@actions, &(&1 == action)) do
      r * length(@actions) + a
    else
      _ -> nil
    end
  end

  @doc "Single permission bit for a resource/action pair."
  def bit(resource, action) do
    case bit_index(resource, action) do
      nil -> 0
      index -> bsl(1, index)
    end
  end

  @doc "Mask with every resource/action bit set (no admin bit)."
  def all_mask, do: bsl(1, @admin_bit_position) - 1

  @doc "Mask granting everything, including the admin bit."
  def full_mask, do: all_mask() ||| bsl(1, @admin_bit_position)

  @doc "The admin bit itself."
  def admin_bit, do: bsl(1, @admin_bit_position)

  @doc "True when the mask carries the admin bit."
  def admin?(mask) when is_integer(mask), do: (mask &&& admin_bit()) != 0
  def admin?(_), do: false

  @doc "True when mask grants the given resource/action (admin bit counts)."
  def has_permission?(mask, resource, action) when is_integer(mask) do
    admin?(mask) or (mask &&& bit(resource, action)) != 0
  end

  def has_permission?(_, _, _), do: false

  @doc "Serializable permission catalog for the admin UI."
  def definitions do
    for resource <- @resources, action <- @actions do
      %{
        resource: resource,
        action: action,
        bit: bit_index(resource, action)
      }
    end
  end
end
