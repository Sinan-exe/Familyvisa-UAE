import type { ReactNode } from "react";
import { Plus } from "lucide-react";

/** Questions that open one at a time. Used by the homepage, the visa pages and blog articles. */
export function FaqSection({
  id,
  title,
  intro,
  items,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  items: { question: string; answer: ReactNode }[];
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="bg-mist px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <h2
          id={`${id}-title`}
          className="text-[clamp(2.5rem,7vw,4.5rem)] leading-none font-bold tracking-[-0.04em] text-balance"
        >
          {title}
        </h2>
        {intro}
        <div className="mt-8">
          {items.map(({ question, answer }, index) => (
            <details key={question} name={id} open={index === 0} className="group border-b border-ink/15">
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
              <div className="faq-answer max-w-[62ch] pb-6 text-[1.0625rem] leading-relaxed text-pretty text-ink-soft">
                {answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
