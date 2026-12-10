import "server-only";
import { compile, run } from "@mdx-js/mdx";
import { cacheLife } from "next/cache";
import type { ComponentProps } from "react";
import * as runtime from "react/jsx-runtime";

/** MDX from content/ is ours, compiled once per deploy. */
async function compileMdx(source: string): Promise<string> {
  "use cache";
  cacheLife("max");
  return String(await compile(source, { outputFormat: "function-body" }));
}

const components = {
  h2: (p: ComponentProps<"h2">) => <h2 className="mt-8 mb-3 text-base font-semibold text-white" {...p} />,
  h3: (p: ComponentProps<"h3">) => <h3 className="mt-6 mb-2 text-sm font-semibold text-white" {...p} />,
  p: (p: ComponentProps<"p">) => <p className="my-3 leading-relaxed" {...p} />,
  strong: (p: ComponentProps<"strong">) => <strong className="font-semibold text-white" {...p} />,
  blockquote: (p: ComponentProps<"blockquote">) => (
    <blockquote className="my-4 rounded-lg border-l-2 border-brand/60 bg-white/3 px-4 py-1 text-white/80" {...p} />
  ),
  ul: (p: ComponentProps<"ul">) => <ul className="my-3 list-disc space-y-1.5 pl-5" {...p} />,
  ol: (p: ComponentProps<"ol">) => <ol className="my-3 list-decimal space-y-1.5 pl-5" {...p} />,
  a: (p: ComponentProps<"a">) => <a className="text-brand-soft underline underline-offset-4" {...p} />,
  pre: (p: ComponentProps<"pre">) => (
    <pre className="my-4 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-xs leading-relaxed text-white/80 [&_code]:bg-transparent [&_code]:p-0" {...p} />
  ),
  code: (p: ComponentProps<"code">) => <code className="rounded bg-white/8 px-1 py-0.5 font-mono text-[0.85em] text-white" {...p} />,
};

export async function Mdx({ source }: { source: string }) {
  const code = await compileMdx(source);
  const { default: Content } = await run(code, { ...runtime, baseUrl: import.meta.url });
  return (
    <div className="text-sm text-white/70">
      <Content components={components} />
    </div>
  );
}
