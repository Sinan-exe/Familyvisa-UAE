"use client";

import { useState } from "react";
import { Banknote, BedDouble, HeartHandshake, Users } from "lucide-react";
import { useSiteData } from "@/components/site-data-provider";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { fill } from "@/lib/site";

const WINDOWS = [
  {
    id: "salary",
    label: "I earn AED {salary_parents} or more a month",
    short: "salary",
    icon: Banknote,
    missing:
      "AED {salary_parents} is the minimum in Dubai. If you’re close, or you own a business, ask us before you rule it out.",
  },
  {
    id: "home",
    label: "My home has two bedrooms or more",
    short: "home",
    icon: BedDouble,
    missing:
      "Your home has to suit the number of people living in it, so we advise two bedrooms. The tenancy contract should be in your name.",
  },
  {
    id: "both",
    label: "I’m bringing both my parents",
    short: "bringing one parent",
    icon: Users,
    missing:
      "Both parents normally come together. One can come alone if the other has died or they’re divorced, with an attested certificate to show it.",
  },
  {
    id: "support",
    label: "I support them with money",
    short: "proof of support",
    icon: HeartHandshake,
    missing:
      "They have to depend on you. Bank transfers in their name are a good start, so keep every record.",
  },
] as const;

export function ParentsHouse() {
  const data = useSiteData();
  const [lit, setLit] = useState<ReadonlySet<string>>(new Set());
  const dark = WINDOWS.filter(({ id }) => !lit.has(id));

  function toggle(id: string) {
    setLit((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  const message =
    lit.size === 0
      ? "Hello! I’d like to sponsor my parents in the UAE. Can you check if I qualify?"
      : dark.length === 0
        ? fill(
            "Hello! I’d like to sponsor both my parents. I earn AED {salary_parents} or more, have a two-bedroom home and support them with money. What’s next?",
            data,
          )
        : `Hello! I’d like to sponsor my parents. I’m not sure about: ${dark.map(({ short }) => short).join(", ")}. Can you help?`;

  return (
    <section aria-labelledby="house-title" className="px-5 pt-24 pb-20 sm:pt-32 sm:pb-28">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-2">
          <h2
            id="house-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            Is your home ready for them?
          </h2>
          <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
            Parents have stricter rules than a spouse or children. Turn on a light for everything
            that’s true for you.
          </p>
        </div>

        <div className="self-center overflow-hidden rounded-[2.25rem] lg:col-start-1 lg:row-span-2 lg:row-start-1 bg-[linear-gradient(in_oklab,#16324a,#4a5f86_60%,#d99a7a)] px-4 pt-10 sm:px-10 sm:pt-14">
          <div aria-hidden className="mx-auto h-20 bg-[#a8503a] [clip-path:polygon(14%_0,86%_0,100%_100%,0_100%)] sm:h-28" />
          <fieldset className="mx-3 bg-[#f3dfc0] px-3 pt-5 sm:mx-5 sm:px-6 sm:pt-7">
            <legend className="sr-only">Tick what’s true for you</legend>
            <div className="grid grid-cols-2 gap-3 sm:gap-5">
              {WINDOWS.map(({ id, label, icon: Icon }) => (
                <label
                  key={id}
                  className="flex min-h-38 cursor-pointer flex-col justify-between gap-3 rounded-t-3xl rounded-b-md border-4 border-white bg-[#2a4057] p-3.5 text-[0.9375rem] leading-snug font-medium text-white transition-[background-color,color,box-shadow] duration-200 ease-out hover:bg-[#35506c] has-checked:bg-[#ffd875] has-checked:text-ink has-checked:shadow-[0_0_2.5rem_rgb(255_200_80/0.75)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-palm sm:min-h-44 sm:p-5 sm:text-base"
                >
                  <span className="flex items-center justify-between">
                    <Icon size={26} strokeWidth={1.75} absoluteStrokeWidth aria-hidden />
                    <input
                      type="checkbox"
                      checked={lit.has(id)}
                      onChange={() => toggle(id)}
                      className="size-5.5 cursor-pointer accent-palm"
                    />
                  </span>
                  <span className="text-pretty">{fill(label, data)}</span>
                </label>
              ))}
            </div>
            <div aria-hidden className="mx-auto mt-6 h-24 w-20 rounded-t-full bg-palm-deep sm:h-30 sm:w-24">
              <span className="relative top-1/2 left-[72%] block size-2.5 rounded-full bg-[#ffd875]" />
            </div>
          </fieldset>
        </div>

        <div>
          <div aria-live="polite" className="border-t border-line pt-6 lg:min-h-96">
            <p className="text-2xl font-bold tracking-[-0.02em]">
              {dark.length === 0 ? "You look ready to sponsor them" : `${lit.size} of 4 lights on`}
            </p>
            {dark.length === 0 ? (
              <p className="mt-2 max-w-[48ch] leading-relaxed text-pretty text-ink-soft">
                Immigration has the final say, but you meet the main conditions. Next, get your own
                birth certificate attested. It proves they’re your parents.
              </p>
            ) : (
              <>
                <p className="mt-2 text-ink-soft">
                  {lit.size === 0 ? "Here’s what each one means." : "What to know about the rest:"}
                </p>
                <ul className="mt-4 grid gap-4">
                  {dark.map(({ id, icon: Icon, missing }) => (
                    <li key={id} className="flex gap-4">
                      <Icon size={22} strokeWidth={1.75} absoluteStrokeWidth aria-hidden className="mt-0.5 shrink-0 text-palm" />
                      <p className="max-w-[50ch] text-[0.9375rem] leading-relaxed text-pretty">{fill(missing, data)}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="mt-7">
            <WhatsAppButton message={message}>
              {dark.length === 0 ? "Start their visas" : "Check my case"}
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
