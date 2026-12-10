import * as Sentry from "@sentry/nextjs";
import { afterEach, expect, test, vi } from "vitest";
import { scrubTokens, sentryOptions } from "./sentry-options";

afterEach(() => vi.restoreAllMocks());

test("scrubTokens removes one-time tokens from URLs and fields", () => {
  expect(scrubTokens("/api/auth/verify-email?token=abc.def&callbackURL=/dashboard")).toBe(
    "/api/auth/verify-email?token=[Filtered]&callbackURL=/dashboard",
  );
  expect(scrubTokens({ query: [["token", "abc"]], token: "abc", url: "/labs" })).toEqual({
    query: [["token", "[Filtered]"]],
    token: "[Filtered]",
    url: "/labs",
  });
});

// Runs the real SDK, so this fails if an upgrade stops calling our hooks.
test("a trace never leaves with a token in it, and Sentry ignores none of our options", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const sent: string[] = [];
  Sentry.init({
    ...sentryOptions,
    dsn: "https://key@example.com/1",
    enabled: true,
    tracesSampleRate: 1,
    transport: () => ({
      send: async (envelope: unknown) => {
        sent.push(JSON.stringify(envelope));
        return {};
      },
      flush: async () => true,
    }),
  });
  const target = "/api/auth/verify-email?token=SECRET&callbackURL=/dashboard";
  Sentry.startSpan({ name: "GET /api/auth/[...all]", attributes: { "http.target": target } }, () => {});
  await Sentry.flush(2000);

  const traces = sent.join("\n");
  expect(traces).toContain("token=[Filtered]");
  expect(traces).not.toContain("SECRET");
  expect(warn.mock.calls.flat().join("\n")).not.toMatch(/are ignored/);
  await Sentry.close(0);
});
