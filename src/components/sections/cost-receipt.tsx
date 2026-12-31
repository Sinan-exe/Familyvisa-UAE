"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { TextMorph } from "torph/react";
import { useSiteData } from "@/components/site-data-provider";
import { Segmented } from "@/components/segmented";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { formatAed, receiptFor, totalOf, type Family } from "./fees";

const PEOPLE: { id: keyof Family; label: string; one: string; many: string; max: number }[] = [
  { id: "spouse", label: "Spouse", one: "spouse", many: "spouses", max: 4 },
  { id: "under18", label: "Children under 18", one: "child under 18", many: "children under 18", max: 10 },
  { id: "over18", label: "Children 18 or over", one: "child 18 or over", many: "children 18 or over", max: 10 },
  { id: "parents", label: "Parents", one: "parent", many: "parents", max: 4 },
];

const KINDS = [
  { id: "new", label: "New visa" },
  { id: "renewal", label: "Renewal" },
] as const;

const PLACES = [
  { id: "outside", label: "Outside the UAE" },
  { id: "inside", label: "Already here" },
] as const;

const MORPH = { duration: 300, ease: "cubic-bezier(0.23, 1, 0.32, 1)" };

export function CostReceipt() {
  const { fees } = useSiteData();
  const [family, setFamily] = useState<Family>({ spouse: 1, under18: 0, over18: 0, parents: 0 });
  const [kind, setKind] = useState<"new" | "renewal">("new");
  const [place, setPlace] = useState<"outside" | "inside">("outside");
  const [hasFile, setHasFile] = useState(false);

  const lines = receiptFor({ family, kind, inside: place === "inside", hasFile }, fees);
  const total = formatAed(totalOf(lines));

  const who = PEOPLE.filter(({ id }) => family[id] > 0)
    .map(({ id, one, many }) => `${family[id]} ${family[id] === 1 ? one : many}`)
    .join(", ");
  const message = [
    `Hello! I’d like a quote for a family visa ${kind === "new" ? "application" : "renewal"}: ${who}.`,
    kind === "new" &&
      (place === "inside" ? "They are already in the UAE." : "They are outside the UAE."),
    kind === "new" && (hasFile ? "I already have a family file." : "This is my first time sponsoring."),
    `Your website estimated AED ${total}. Can you confirm?`,
  ]
    .filter(Boolean)
    .join(" ");

  const change = (id: keyof Family, by: number) =>
    setFamily((current) => ({ ...current, [id]: current[id] + by }));

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}>
      <section id="calculator" aria-labelledby="cost-title" className="bg-[#e4f2f5] px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-start gap-x-20 gap-y-12 lg:grid-cols-[1fr_26rem]">
          <div>
            <h2
              id="cost-title"
              className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
            >
              What will it cost?
            </h2>
            <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
              Add everyone you’re sponsoring. Each fee shows up on the receipt, including ours.
            </p>

            <div className="mt-8 [&_fieldset]:bg-white/60">
              <Segmented legend="New visa or renewal?" name="kind" options={KINDS} value={kind} onChange={setKind} />
            </div>

            <ul className="mt-6 max-w-lg">
              {PEOPLE.map(({ id, label, max }) => (
                <li
                  key={id}
                  className="flex min-h-17 items-center justify-between border-b border-ink/10 text-lg font-medium"
                >
                  {label}
                  <span className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Remove one: ${label}`}
                      disabled={family[id] === 0}
                      onClick={() => change(id, -1)}
                      className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-highlight active:scale-[0.94] disabled:cursor-default disabled:bg-white disabled:opacity-40"
                    >
                      <Minus size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
                    </button>
                    <output aria-label={label} className="w-9 text-center tabular-nums">
                      {family[id]}
                    </output>
                    <button
                      type="button"
                      aria-label={`Add one: ${label}`}
                      disabled={family[id] === max}
                      onClick={() => change(id, 1)}
                      className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-highlight active:scale-[0.94] disabled:cursor-default disabled:bg-white disabled:opacity-40"
                    >
                      <Plus size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
                    </button>
                  </span>
                </li>
              ))}
            </ul>

            {kind === "new" && (
              <div className="mt-7">
                <p className="mb-3 text-lg font-medium">Where are they now?</p>
                <div className="[&_fieldset]:bg-white/60">
                  <Segmented legend="Where are they now?" name="place" options={PLACES} value={place} onChange={setPlace} />
                </div>
                <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={hasFile}
                    onChange={(event) => setHasFile(event.target.checked)}
                    className="size-5 shrink-0 cursor-pointer accent-palm"
                  />
                  I’ve sponsored family in the UAE before
                </label>
              </div>
            )}
          </div>

          <div className="receipt-shadow">
            <div className="receipt px-7 pt-9 pb-12 sm:px-9">
              <h3 className="text-xl font-bold tracking-[-0.02em]">Your estimate</h3>
              <p className="mt-1 min-h-6 text-[0.9375rem] text-ink-soft first-letter:uppercase">
                {who || "Nobody added yet"}
              </p>

              <ul className="mt-6 border-t-2 border-dashed border-line pt-3">
                <AnimatePresence initial={false}>
                  {lines.map(({ id, label, hint, each, count }) => (
                    <motion.li
                      key={id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex justify-between gap-4 py-2.5">
                        <div>
                          <p className="font-medium">
                            {label}
                            {count > 1 && (
                              <span className="font-normal text-ink-soft tabular-nums">
                                {" "}
                                {formatAed(each)} × {count}
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-ink-soft">{hint}</p>
                        </div>
                        <p className="font-medium tabular-nums">{formatAed(each * count)}</p>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              {lines.length === 0 && (
                <p className="py-6 text-ink-soft">Add a family member to see the fees.</p>
              )}

              <div className="mt-3 flex items-baseline justify-between border-t-2 border-dashed border-line pt-5">
                <p className="text-lg font-bold">Total</p>
                <p className="flex items-baseline gap-1.5 text-3xl font-bold tracking-[-0.03em] tabular-nums">
                  <span className="text-lg tracking-normal">AED</span>
                  <TextMorph {...MORPH}>{total}</TextMorph>
                </p>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-pretty text-ink-soft">
                For a 2-year visa. Certificate attestation, translation and health insurance are extra
                if you need them.
                {family.parents > 0 && " Parents’ visas last 1 year and may need a refundable deposit."}
              </p>
              {lines.length > 0 && (
                <div className="mt-6 [&>a]:w-full [&>a]:justify-center">
                  <WhatsAppButton message={message}>Get my exact quote</WhatsAppButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
