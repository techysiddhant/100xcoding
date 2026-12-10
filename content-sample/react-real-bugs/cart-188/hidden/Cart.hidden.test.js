import { render, fireEvent } from "@testing-library/react";
import Cart from "./Cart";

const items = () => [
  { id: "chai-250", name: "Masala chai, 250 g", price: 120, qty: 2 },
  { id: "atta-5kg", name: "Atta, 5 kg", price: 290, qty: 1 },
  { id: "ghee-500", name: "Ghee, 500 ml", price: 360, qty: 1 },
];

test("task-1: the cart lists every item and the total", () => {
  const { getByText } = render(<Cart initialItems={items()} />);
  expect(getByText("Masala chai, 250 g")).toBeTruthy();
  expect(getByText("Ghee, 500 ml")).toBeTruthy();
  expect(getByText("Total: ₹890")).toBeTruthy();
});

test("task-2: remove takes the item out of the list and the total", () => {
  const { getByLabelText, queryByText, getByText } = render(<Cart initialItems={items()} />);
  fireEvent.click(getByLabelText("Remove Atta, 5 kg"));
  expect(queryByText("Atta, 5 kg")).toBeNull();
  expect(getByText("Total: ₹600")).toBeTruthy();
});

test("task-2: removing two items in a row removes both", () => {
  const { getByLabelText, queryByText, getByText } = render(<Cart initialItems={items()} />);
  fireEvent.click(getByLabelText("Remove Masala chai, 250 g"));
  fireEvent.click(getByLabelText("Remove Ghee, 500 ml"));
  expect(queryByText("Masala chai, 250 g")).toBeNull();
  expect(queryByText("Ghee, 500 ml")).toBeNull();
  expect(getByText("Total: ₹290")).toBeTruthy();
});

test("task-3: +1 updates the quantity and the total", () => {
  const { getByLabelText, getByText } = render(<Cart initialItems={items()} />);
  fireEvent.click(getByLabelText("Add one Masala chai, 250 g"));
  expect(getByText("× 3")).toBeTruthy();
  expect(getByText("Total: ₹1010")).toBeTruthy();
});

test("task-3: the original list from the server isn't changed", () => {
  const fromServer = items();
  const { getByLabelText } = render(<Cart initialItems={fromServer} />);
  fireEvent.click(getByLabelText("Add one Masala chai, 250 g"));
  fireEvent.click(getByLabelText("Remove Atta, 5 kg"));
  expect(fromServer).toHaveLength(3);
  expect(fromServer[0].qty).toBe(2);
});
