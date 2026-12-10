import { render, fireEvent } from "@testing-library/react";
import AddToCart from "./AddToCart";

const product = { id: "p1", name: "Masala chai", price: 120 };

test("task-1: the cart starts empty", () => {
  const { getByText } = render(<AddToCart product={product} />);
  expect(getByText("In cart: 0")).toBeTruthy();
});

test("task-2: one tap on Add 2 adds two items", () => {
  const { getByRole, getByText } = render(<AddToCart product={product} />);
  fireEvent.click(getByRole("button", { name: "Add 2" }));
  expect(getByText("In cart: 2")).toBeTruthy();
});
