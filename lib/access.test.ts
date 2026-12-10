import { describe, expect, it } from "vitest";
import { hasAccess, shouldAutoApprove } from "./access";

describe("shouldAutoApprove", () => {
  it("approves while under the limit", () => {
    expect(shouldAutoApprove({ approved: 0, limit: 50 })).toBe(true);
    expect(shouldAutoApprove({ approved: 49, limit: 50 })).toBe(true);
  });
  it("stops at the limit", () => {
    expect(shouldAutoApprove({ approved: 50, limit: 50 })).toBe(false);
    // An admin can approve past the limit; that never reopens automatic approval.
    expect(shouldAutoApprove({ approved: 61, limit: 50 })).toBe(false);
  });
  it("approves nobody automatically when the limit is 0", () => {
    expect(shouldAutoApprove({ approved: 0, limit: 0 })).toBe(false);
  });
});

describe("hasAccess", () => {
  it("lets approved users and admins in, and keeps pending users out", () => {
    expect(hasAccess({ access: "approved", isAdmin: false })).toBe(true);
    expect(hasAccess({ access: "pending", isAdmin: false })).toBe(false);
    expect(hasAccess({ access: null, isAdmin: false })).toBe(false);
    expect(hasAccess({ access: "pending", isAdmin: true })).toBe(true);
  });
});
