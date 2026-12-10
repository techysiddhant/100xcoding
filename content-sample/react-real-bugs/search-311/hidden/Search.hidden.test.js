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
  type(getByLabelText("Search products"), "ghee");
  await api.answer("ghee", ["Ghee"]);
  expect(shown(getByLabelText)).toEqual(["Ghee"]);
});

test("task-2: a slow, older response never replaces newer results", async () => {
  const api = controlledSearch();
  const { getByLabelText } = render(<Search searchProducts={api.searchProducts} />);
  const input = getByLabelText("Search products");
  type(input, "c");
  type(input, "ch");
  type(input, "chi");
  await api.answer("chi", ["Chikki", "Chilli flakes"]);
  await api.answer("c", ["Masala chai", "Chana dal", "Cheese slices"]);
  await api.answer("ch", ["Chana dal", "Cheese slices"]);
  expect(shown(getByLabelText)).toEqual(["Chikki", "Chilli flakes"]);
});

test("task-2: answers that arrive in order still show the latest", async () => {
  const api = controlledSearch();
  const { getByLabelText } = render(<Search searchProducts={api.searchProducts} />);
  const input = getByLabelText("Search products");
  type(input, "ch");
  await api.answer("ch", ["Chana dal", "Cheese slices"]);
  type(input, "chai");
  await api.answer("chai", ["Masala chai"]);
  expect(shown(getByLabelText)).toEqual(["Masala chai"]);
});

test("task-3: clearing the search clears the results, even mid-request", async () => {
  const api = controlledSearch();
  const { getByLabelText } = render(<Search searchProducts={api.searchProducts} />);
  const input = getByLabelText("Search products");
  type(input, "ch");
  type(input, "");
  await api.answer("ch", ["Chana dal", "Cheese slices"]);
  expect(shown(getByLabelText)).toEqual([]);
});
