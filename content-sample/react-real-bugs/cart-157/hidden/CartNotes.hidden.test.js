import { render, fireEvent } from "@testing-library/react";
import CartNotes from "./CartNotes";

const three = [
  { id: "chai", name: "Masala chai", note: "" },
  { id: "biscuits", name: "Butter biscuits", note: "" },
  { id: "rusk", name: "Elaichi rusk", note: "" },
];

test("task-1: every item in the cart is shown", () => {
  const { getByText } = render(<CartNotes items={three} onRemove={() => {}} />);
  for (const item of three) expect(getByText(item.name)).toBeTruthy();
});

test("task-2: removing the first item keeps the others' notes", () => {
  const { getByLabelText, rerender } = render(<CartNotes items={three} onRemove={() => {}} />);
  fireEvent.change(getByLabelText("Note for Masala chai"), { target: { value: "gift wrap" } });
  fireEvent.change(getByLabelText("Note for Elaichi rusk"), { target: { value: "no sugar" } });
  rerender(<CartNotes items={[three[1], three[2]]} onRemove={() => {}} />);
  expect(getByLabelText("Note for Butter biscuits").value).toBe("");
  expect(getByLabelText("Note for Elaichi rusk").value).toBe("no sugar");
});

test("task-2: removing a middle item keeps the last item's note", () => {
  const { getByLabelText, rerender } = render(<CartNotes items={three} onRemove={() => {}} />);
  fireEvent.change(getByLabelText("Note for Butter biscuits"), { target: { value: "extra packs" } });
  fireEvent.change(getByLabelText("Note for Elaichi rusk"), { target: { value: "no sugar" } });
  rerender(<CartNotes items={[three[0], three[2]]} onRemove={() => {}} />);
  expect(getByLabelText("Note for Masala chai").value).toBe("");
  expect(getByLabelText("Note for Elaichi rusk").value).toBe("no sugar");
});

test("task-3: remove passes the item's id", () => {
  const removed = [];
  const { getAllByRole } = render(<CartNotes items={three} onRemove={(id) => removed.push(id)} />);
  fireEvent.click(getAllByRole("button", { name: "Remove" })[1]);
  expect(removed).toEqual(["biscuits"]);
});
