defmodule BlockchainAppWeb.ErrorJSONTest do
  use ExUnit.Case, async: true

  alias BlockchainAppWeb.ErrorJSON

  test "renders detail from template name" do
    assert ErrorJSON.render("404.json", %{}) ==
             %{errors: %{detail: "Not Found"}}

    assert ErrorJSON.render("500.json", %{}) ==
             %{errors: %{detail: "Internal Server Error"}}
  end
end
