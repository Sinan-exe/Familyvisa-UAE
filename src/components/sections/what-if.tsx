import { Plus } from "lucide-react";
import type { Faq } from "@/lib/site";

/** Common worries, edited in the admin panel. */
export function WhatIf({ cases }: { cases: Faq[] }) {
  if (cases.length === 0) return null;

  return (
    <section id="questions" aria-labelledby="questions-title" className="bg-mist px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <h2
          id="questions-title"
          className="text-[clamp(2.5rem,7vw,4.5rem)] leading-none font-bold tracking-[-0.04em]"
        >
          What if…
        </h2>
        <div className="mt-8">
          {cases.map(({ question, answer }, index) => (
            <details key={question} name="what-if" open={index === 0} className="group border-b border-ink/15">
              <summary className="flex min-h-17 cursor-pointer list-none items-center justify-between gap-6 py-4 text-xl font-medium tracking-[-0.01em] transition-colors duration-150 hover:text-palm-deep [&::-webkit-details-marker]:hidden">
                <h3>{question}</h3>
                <Plus
                  size={22}
                  strokeWidth={2}
                  absoluteStrokeWidth
                  aria-hidden
                  className="shrink-0 transition-transform duration-200 ease-out group-open:rotate-45"
                />
              </summary>
              <p className="max-w-[62ch] pb-6 text-[1.0625rem] leading-relaxed text-pretty text-ink-soft">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
