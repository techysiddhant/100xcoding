/**
 * Create the first admin account (email + password).
 *
 *   pnpm admin:create you@example.com "Your Name"
 *
 * The password is asked for at a hidden prompt, so it never lands in shell history.
 */
import "dotenv/config";
import { createInterface } from "node:readline";
import { eq } from "drizzle-orm";

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    let prompted = false;
    out._writeToOutput = (s: string) => {
      // Print the prompt once, then swallow the echoed characters.
      if (!prompted) {
        out.output.write(s);
        prompted = true;
      }
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

async function main() {
  const [email, name] = process.argv.slice(2);
  if (!email || !name) {
    console.error('Usage: pnpm admin:create <email> "<name>"');
    process.exit(1);
  }

  const { db, schema } = await import("../lib/db");
  const { auth } = await import("../lib/auth");
  const lower = email.toLowerCase();

  const existing = await db.select().from(schema.user).where(eq(schema.user.email, lower));
  if (existing.length === 0) {
    const password = await askHidden("Password (min 8 characters): ");
    if (password.length < 8) {
      console.error("Password must be at least 8 characters.");
      process.exit(1);
    }
    // Create the account through the admin API (server call, no session) so it can be an admin.
    // The operator owns this address, so mark it verified (sign-in requires a verified email).
    await auth.api.createUser({
      body: { email: lower, name, password, role: "admin", data: { emailVerified: true } },
    });
  }
  // Admins always have access; mark it too, so the account reads as approved everywhere.
  await db
    .update(schema.user)
    .set({ role: "admin", emailVerified: true, access: "approved", approvedAt: new Date(), approvedBy: "auto" })
    .where(eq(schema.user.email, lower));

  console.log(`Admin ready: ${lower}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
