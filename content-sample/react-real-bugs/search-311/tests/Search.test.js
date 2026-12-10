import { render, fireEvent, act } from "@testing-library/react";
import Search from "./Search";

function controlledSearch() {
  const pending = [];
  const searchProducts = (query) =>
    new Promise((resolve) => {
      pending.push({ query, resolve });
    });
  async function answer(query, names) {
    const request = pending.find((p) => p.query === query);
    await act(async () => {
      request.resolve(names.map((name) => ({ id: name, name })));
    });
  }
  return { searchProducts, answer };
}

function type(input, value) {
  fireEvent.change(input, { target: { value } });
}

const shown = (getByLabelText) => [...getByLabelText("Results").querySelectorAll("li")].map((li) => li.textContent);

test("task-1: typing a search shows its results", async () => {
  const api = controlledSearch();
  const { getByLabelText } = render(<Search searchProducts={api.searchProducts} />);
  type(getByLabelText("Search products"), "chai");
  await api.answer("chai", ["Masala chai"]);
  expect(shown(getByLabelText)).toEqual(["Masala chai"]);
});

test("task-2: a slow, older response never replaces newer results", async () => {
  const api = controlledSearch();
  const { getByLabelText } = render(<Search searchProducts={api.searchProducts} />);
  const input = getByLabelText("Search products");
  type(input, "ch");
  type(input, "chai");
  await api.answer("chai", ["Masala chai"]);
  await api.answer("ch", ["Chana dal", "Cheese slices"]);
  expect(shown(getByLabelText)).toEqual(["Masala chai"]);
});
