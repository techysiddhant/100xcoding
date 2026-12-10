import { render, fireEvent } from "@testing-library/react";
import Cart from "./Cart";

const items = () => [
  { id: "chai-250", name: "Masala chai, 250 g", price: 120, qty: 2 },
  { id: "atta-5kg", name: "Atta, 5 kg", price: 290, qty: 1 },
];

test("task-1: the cart lists every item and the total", () => {
  const { getByText } = render(<Cart initialItems={items()} />);
  expect(getByText("Masala chai, 250 g")).toBeTruthy();
  expect(getByText("Atta, 5 kg")).toBeTruthy();
  expect(getByText("Total: ₹530")).toBeTruthy();
});

test("task-2: remove takes the item out of the list and the total", () => {
  const { getByLabelText, queryByText, getByText } = render(<Cart initialItems={items()} />);
  fireEvent.click(getByLabelText("Remove Atta, 5 kg"));
  expect(queryByText("Atta, 5 kg")).toBeNull();
  expect(getByText("Total: ₹240")).toBeTruthy();
});
