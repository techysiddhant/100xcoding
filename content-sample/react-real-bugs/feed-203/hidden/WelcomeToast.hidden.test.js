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
  expect(getAllByRole("status")[0].textContent).toContain("Asha");
});

test("task-2: still one toast per sign-in after several account switches", () => {
  const bus = makeBus();
  const { getAllByRole, rerender } = render(<WelcomeToast user={{ id: "asha" }} bus={bus} />);
  rerender(<WelcomeToast user={{ id: "ravi" }} bus={bus} />);
  rerender(<WelcomeToast user={{ id: "asha" }} bus={bus} />);
  bus.login("Asha");
  expect(getAllByRole("status")).toHaveLength(1);
  bus.login("Asha");
  expect(getAllByRole("status")).toHaveLength(2);
});

test("task-2: only one listener at a time", () => {
  const bus = makeBus();
  const { rerender } = render(<WelcomeToast user={{ id: "asha" }} bus={bus} />);
  rerender(<WelcomeToast user={{ id: "ravi" }} bus={bus} />);
  expect(bus.listeners).toBe(1);
});

test("task-3: stops listening when it unmounts", () => {
  const bus = makeBus();
  const { unmount } = render(<WelcomeToast user={{ id: "asha" }} bus={bus} />);
  unmount();
  expect(bus.listeners).toBe(0);
});
