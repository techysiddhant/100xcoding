/** Formats a file with Prettier, downloaded the first time it's needed. Throws on code that doesn't parse. */
export async function formatCode(path: string, code: string): Promise<string> {
  const css = path.endsWith(".css");
  if (!css && !/\.jsx?$/.test(path)) return code;
  const [{ format }, plugins] = await Promise.all([
    import("prettier/standalone"),
    css ? import("prettier/plugins/postcss").then((p) => [p.default]) : Promise.all([import("prettier/plugins/babel"), import("prettier/plugins/estree")]).then((ps) => ps.map((p) => p.default)),
  ]);
  // 120 matches how the labs' starter code is written, so a format touches the least.
  return format(code, { parser: css ? "css" : "babel", plugins: plugins as never[], printWidth: 120 });
}
