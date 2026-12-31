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

/** The coding page's ticket: the report reads as the reporter's own words, the steps as a side note. */
const reportComponents = {
  ...components,
  blockquote: (p: ComponentProps<"blockquote">) => <blockquote {...p} />,
  p: (p: ComponentProps<"p">) => <p className="mt-3.5 leading-[1.6]" {...p} />,
  pre: (p: ComponentProps<"pre">) => (
    <pre className="mt-4 overflow-x-auto rounded-[10px] bg-app-card px-3.5 py-3 font-mono text-xs leading-[1.8] text-app-soft [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit" {...p} />
  ),
};
/** The result page: the explanation is the main thing to read there. */
const resultComponents = {
  ...components,
  h2: (p: ComponentProps<"h2">) => <h2 className="mt-8 mb-2 text-[17px] font-bold text-app-text" {...p} />,
  p: (p: ComponentProps<"p">) => <p className="mt-3 first:mt-0" {...p} />,
  pre: (p: ComponentProps<"pre">) => (
    <pre className="my-4 overflow-x-auto rounded-[10px] bg-app-card px-4 py-3 font-mono text-[13px] leading-[1.75] text-app-body [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit" {...p} />
  ),
};
const variants = {
  article: { components, className: "text-sm text-white/70" },
  report: { components: reportComponents, className: "text-[14.5px] text-app-body" },
  result: { components: resultComponents, className: "max-w-[66ch] text-[15.5px] leading-[1.7] text-app-body [&>:first-child]:mt-0" },
  aside: { components, className: "text-[13px] text-app-muted [&>:first-child]:mt-0" },
};

export async function Mdx({ source, variant = "article" }: { source: string; variant?: keyof typeof variants }) {
  const code = await compileMdx(source);
  const { default: Content } = await run(code, { ...runtime, baseUrl: import.meta.url });
  return (
    <div className={variants[variant].className}>
      <Content components={variants[variant].components} />
    </div>
  );
}
