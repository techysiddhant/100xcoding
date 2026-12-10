/**
 * The database is behind the code: a migration hasn't been applied yet.
 * Postgres 42P01 = undefined_table, 42703 = undefined_column.
 */
export function isMissingTable(e: unknown): boolean {
  const err = e as { code?: string; cause?: { code?: string } };
  const code = err?.cause?.code ?? err?.code;
  return code === "42P01" || code === "42703";
}
