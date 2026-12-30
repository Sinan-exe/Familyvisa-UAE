import { Plus } from "lucide-react";
import { FEES, formatAed } from "./fees";

const insideExtra = FEES.entryPermitInside + FEES.changeStatus - FEES.entryPermitOutside;

// Rules from familyvisauae.ae and GDRFA Dubai. Re-check them before launch.
const CASES = [
  {
    question: "I earn less than AED 4,000?",
    answer:
      "You can still sponsor your spouse and children from AED 3,000 a month if your employer gives you accommodation. You’ll need a letter from them to prove it.",
  },
  {
    question: "They’re already here on a visit visa?",
    answer: `They can switch to a family visa without leaving the UAE. It costs AED ${formatAed(insideExtra)} more per person, because it needs a different permit and a change of status.`,
  },
  {
    question: "The wife is the one sponsoring?",
    answer:
      "She can sponsor her husband and children too. Immigration looks at each case, and may ask for a higher salary or a no-objection letter from the husband. Ask us to check before you apply.",
  },
  {
    question: "My son is over 18?",
    answer:
      "You can keep sponsoring him until he turns 25 if he’s studying full time. Daughters can stay on your visa at any age until they marry.",
  },
  {
    question: "My baby was born in the UAE?",
    answer:
      "Your baby needs their own visa within 120 days of birth. Start with the birth certificate and passport, because the visa can’t begin without them.",
  },
  {
    question: "My certificate isn’t in Arabic or English?",
    answer:
      "You’ll need a legal translation after it’s attested. We can arrange both, so the stamps and the translation match.",
  },
  {
    question: "I change jobs?",
    answer:
      "Your family’s visas depend on yours. In many cases they can be put on hold while you move, so they don’t have to be cancelled. Talk to us before your old visa is cancelled.",
  },
  {
    question: "We were rejected before?",
    answer:
      "It’s often a document problem that can be fixed. Send us the rejection message and we’ll tell you what went wrong before you pay to apply again.",
  },
];

export function WhatIf() {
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
          {CASES.map(({ question, answer }, index) => (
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
