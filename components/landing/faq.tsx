import { PlusIcon } from "lucide-react";

export const faqs = [
  {
    q: "What is 100xcoding?",
    a: "A practice platform for becoming a better developer. Instead of watching tutorials, you practise the work developers actually do. Our first feature is Labs, and more will follow.",
  },
  {
    q: "What are Labs?",
    a: "Labs is where you fix real-feeling production bugs. Each lab is a short course of real bugs from one area of engineering, one bug per chapter. You read the ticket, fix the code in your browser, run it as often as you like, then submit and hidden tests grade your fix. Finishing a chapter unlocks the next, and finishing every chapter completes the lab. Each chapter ends with the idea behind the bug, so you can explain the fix.",
  },
  {
    q: "Who is it for?",
    a: "Developers who can already build things and want to get better at the real work: debugging, reading unfamiliar code and making fixes that hold up in review. That includes students who have built projects, and junior and mid-level developers.",
  },
  {
    q: "Is the beta free?",
    a: "Yes. The beta is free. Paid plans come later, and beta members hear about them first.",
  },
  {
    q: "Why are graded submits limited?",
    a: "Because interviews and production don't give you endless retries. Running your code is free and unlimited; graded submits are limited, and the Submit button shows how many you have left. Use them up and the chapter still completes with your best score, so you can always move on.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. The editor and the task checks run in your browser. Graded runs happen in a fresh sandbox on our side.",
  },
  {
    q: "Is it only React?",
    a: "No. React is the first lab. JavaScript, Node.js, TypeScript, databases and system design labs are planned, opened one at a time after the beta. Labs is also just the first feature of 100xcoding.",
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
