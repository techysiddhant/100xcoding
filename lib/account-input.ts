import { z } from "zod";

/** What the account forms accept. Used on the server; the inputs carry the same limits. */
export const emailInput = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);
export const passwordInput = z.string().min(8, "Use at least 8 characters").max(128, "Use at most 128 characters");
