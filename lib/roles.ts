/** Better Auth's admin plugin can store several roles comma-separated, e.g. "user,admin". */
export function hasRole(role: string | null | undefined, wanted: string): boolean {
  return (role ?? "")
    .split(",")
    .map((r) => r.trim())
    .includes(wanted);
}
