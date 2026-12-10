import { render, act } from "@testing-library/react";
import WelcomeToast from "./WelcomeToast";

function makeBus() {
  const target = new EventTarget();
  let listeners = 0;
  return {
    addEventListener(type, fn) {
      listeners += 1;
      target.addEventListener(type, fn);
    },
    removeEventListener(type, fn) {
      listeners -= 1;
      target.removeEventListener(type, fn);
    },
    login(name) {
      act(() => {
        target.dispatchEvent(new CustomEvent("login", { detail: { name } }));
      });
    },
    get listeners() {
      return listeners;
    },
  };
}

test("task-1: one sign-in shows one welcome toast", () => {
  const bus = makeBus();
  const { getAllByRole } = render(<WelcomeToast user={{ id: "asha" }} bus={bus} />);
  bus.login("Asha");
  expect(getAllByRole("status")).toHaveLength(1);
});

test("task-2: still one toast after switching accounts", () => {
  const bus = makeBus();
  const { getAllByRole, rerender } = render(<WelcomeToast user={{ id: "asha" }} bus={bus} />);
  rerender(<WelcomeToast user={{ id: "ravi" }} bus={bus} />);
  bus.login("Ravi");
  expect(getAllByRole("status")).toHaveLength(1);
});
