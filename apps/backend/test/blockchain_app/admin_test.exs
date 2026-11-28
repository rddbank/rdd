defmodule BlockchainApp.AdminTest do
  use BlockchainApp.DataCase, async: false

  alias BlockchainApp.Admin
  alias BlockchainApp.Admin.Permissions

  setup do
    previous = Application.get_env(:blockchain_app, :admin_wallets)
    Application.put_env(:blockchain_app, :admin_wallets, [])

    on_exit(fn ->
      Application.put_env(:blockchain_app, :admin_wallets, previous)
    end)

    :ok
  end

  describe "bootstrap_admin/1" do
    test "first wallet becomes admin, later wallets do not" do
      assert Admin.bootstrap_admin("EQFirstWallet") == true
      assert Admin.bootstrap_admin("EQSecondWallet") == false

      assert Admin.permissions_for("EQFirstWallet") == Permissions.full_mask()
      assert Admin.permissions_for("EQSecondWallet") == 0
    end

    test "does not bootstrap when :admin_wallets is configured" do
      Application.put_env(:blockchain_app, :admin_wallets, ["UQConfigured"])

      refute Admin.bootstrap_admin("EQRandomWallet")
      assert Admin.permissions_for("EQRandomWallet") == 0
    end

    test "returns false for a missing wallet" do
      refute Admin.bootstrap_admin(nil)
    end
  end
end
