import { PlusIcon } from "lucide-react";

export const faqs = [
  {
    q: "What is 100xcoding?",
    a: "A hands-on practice platform for developers. Each lab is a set of real-feeling production bugs from one area of engineering. You read the ticket, fix the code in your browser, and hidden tests grade your fix.",
  },
  {
    q: "Is the beta free?",
    a: "Yes. The private beta is free for the first 50 people. Paid plans come later, and beta members hear about them first.",
  },
  {
    q: "Why only one graded attempt?",
    a: "Because interviews and production don't give you retries. Practice runs are unlimited; only the final submission is graded, once.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. The editor and the practice tests run in your browser. Graded runs happen in a fresh sandbox on our side.",
  },
  {
    q: "Is it only React?",
    a: "No. React Interview Labs is the starter lab. JavaScript, Node.js, TypeScript, databases and system design labs are planned, opened one at a time after the beta.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-20 px-6 py-24">
      <h2 className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Questions</h2>
      <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <PlusIcon className="size-4 shrink-0 text-white/50 transition-transform group-open:rotate-45" />
            </summary>
            <p className="mt-3 pr-8 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
