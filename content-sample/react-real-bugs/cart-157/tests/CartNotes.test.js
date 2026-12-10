import { render, fireEvent } from "@testing-library/react";
import CartNotes from "./CartNotes";

const items = [
  { id: "chai", name: "Masala chai", note: "" },
  { id: "biscuits", name: "Butter biscuits", note: "" },
];

test("task-1: every item in the cart is shown", () => {
  const { getByText } = render(<CartNotes items={items} onRemove={() => {}} />);
  expect(getByText("Masala chai")).toBeTruthy();
  expect(getByText("Butter biscuits")).toBeTruthy();
});

test("task-2: a note stays with its item after a remove", () => {
  const { getByLabelText, rerender } = render(<CartNotes items={items} onRemove={() => {}} />);
  fireEvent.change(getByLabelText("Note for Masala chai"), { target: { value: "gift wrap" } });
  rerender(<CartNotes items={[items[1]]} onRemove={() => {}} />);
  expect(getByLabelText("Note for Butter biscuits").value).toBe("");
});
