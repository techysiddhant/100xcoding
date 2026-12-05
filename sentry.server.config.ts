import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "@/lib/sentry-options";

Sentry.init({
  ...sentryOptions,
  // Send console.warn and console.error (e.g. failed emails) to Sentry Logs.
  integrations: [Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] })],
});
