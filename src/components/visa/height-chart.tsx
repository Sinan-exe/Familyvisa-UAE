"use client";

import { useState } from "react";
import Image from "next/image";
import { Segmented } from "@/components/segmented";
import { WhatsAppButton } from "@/components/whatsapp-button";

const WHO = [
  { id: "son", label: "Son" },
  { id: "daughter", label: "Daughter" },
] as const;

type Who = (typeof WHO)[number]["id"];
type Answer = { title: string; text: string; needs: string[] };

const MAX_AGE = 27;
/** Where an age sits on the chart, in % from the bottom. */
const at = (age: number) => 5 + (age / MAX_AGE) * 88;

const MARKS = [
  { age: 0, label: "Newborn" },
  { age: 18, label: "Medical test starts" },
  { age: 25, label: "Sons’ limit" },
];

function answerFor(who: Who, age: number, renewing: boolean): Answer {
  // Their birth certificate was checked for the first visa.
  const certificate = renewing ? [] : ["Attested birth certificate"];
  if (age === 0)
    return {
      title: "Yes. Start with the birth certificate.",
      text: "If your baby was born here, you have 120 days from the birth to get the visa. After that, daily fines start.",
      needs: ["Birth certificate", "Your baby’s own passport", "No medical test"],
    };
  if (age < 18)
    return {
      title: renewing ? "Yes, you can renew it." : "Yes, you can sponsor them.",
      text: renewing
        ? "This is the simplest age. They get a new Emirates ID and residence visa, and that’s it."
        : "This is the simplest age. They get an Emirates ID and a residence visa, and that’s it.",
      needs: [...certificate, "Passport", "No medical test"],
    };
  if (who === "daughter")
    return {
      title: "Yes, for as long as she’s unmarried.",
      text: "There’s no upper age limit for daughters. From 18 she takes a medical test, like any adult.",
      needs: [...certificate, "Passport", "Medical test"],
    };
  if (age < 25)
    return {
      title: "Yes, until he turns 25.",
      text: "From 18 he takes a medical test, and immigration can ask for proof that he’s studying.",
      needs: [...certificate, "Passport", "Medical test", "Proof of study"],
    };
  return {
    title: "Not on a normal family visa.",
    text: "At 25 a son usually needs his own visa. Dubai can make an exception if he’s still studying or has just graduated, so ask us first.",
    needs: ["Proof of study or his degree certificate", "Case-by-case approval"],
  };
}

function stickerFor(age: number) {
  if (age < 5) return "/stickers/toddler.webp";
  return age < 18 ? "/stickers/children.webp" : "/stickers/suitcase.webp";
}

export function HeightChart({ renewing = false }: { renewing?: boolean }) {
  const [who, setWho] = useState<Who>("son");
  const [age, setAge] = useState(7);
  const { title, text, needs } = answerFor(who, age, renewing);
  const ageText = age === 0 ? "under 1" : `${age}`;

  return (
    <section aria-labelledby="age-title" className="px-5 pt-24 pb-20 sm:pt-32 sm:pb-28">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <div>
          <h2
            id="age-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            How old are they?
          </h2>
          <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
            {renewing
              ? "A birthday since the last visa can change the rules. Set their age and we’ll tell you what applies now."
              : "The rules change as children grow up. Set the age and we’ll tell you what applies."}
          </p>
        </div>

        {/* A height chart pencilled on a door frame. The slider moves the green mark. */}
        <div
          aria-hidden
          className="relative mx-auto h-84 w-full max-w-112 self-center overflow-hidden rounded-[2.25rem] bg-[#cfeaf8] sm:h-150 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <div className="absolute inset-x-0 bottom-0 h-[5%] bg-[#e3c08d]" />
          <div className="absolute inset-y-0 left-0 w-20 border-e-4 border-[#e6cfa6] bg-[#f7e6c6] sm:w-24">
            {Array.from({ length: MAX_AGE + 1 }, (_, year) => (
              <span
                key={year}
                className={`absolute end-0 h-0.5 bg-[#8b5a10]/45 ${year % 5 === 0 ? "w-8" : "w-4"}`}
                style={{ bottom: `${at(year)}%` }}
              >
                {year % 5 === 0 && year > 0 && (
                  <span className="absolute end-10 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#8b5a10] tabular-nums">
                    {year}
                  </span>
                )}
              </span>
            ))}
          </div>
          {MARKS.filter((mark) => who === "son" || mark.age !== 25).map(({ age: mark, label }) => (
            <div
              key={mark}
              className="absolute end-0 start-20 border-t-2 border-dashed border-ink/25 sm:start-24"
              style={{ bottom: `${at(mark)}%` }}
            >
              {mark > 0 && (
                <span className="absolute end-5 bottom-1.5 text-sm font-medium text-ink-soft">{label}</span>
              )}
            </div>
          ))}
          <div
            className="planner-rise absolute inset-x-0 h-1 translate-y-1/2 bg-palm"
            style={{ bottom: `${at(age)}%` }}
          >
            <span className="absolute start-2 top-1/2 flex h-9 min-w-15 -translate-y-1/2 items-center justify-center rounded-full bg-palm px-3 font-bold text-white tabular-nums sm:start-3">
              {age === 0 ? "Baby" : age}
            </span>
          </div>
          <div className="absolute start-24 end-0 bottom-[5%] flex h-[88%] items-end justify-center sm:start-28">
            <Image
              key={stickerFor(age)}
              src={stickerFor(age)}
              alt=""
              width={520}
              height={520}
              className="sticker sticker-in h-auto! origin-bottom"
              style={{ width: `${age < 18 ? 34 + age * 2.9 : 52}%` }}
            />
          </div>
        </div>

        <div>
          <div>
            <Segmented legend="Son or daughter?" name="child" options={WHO} value={who} onChange={setWho} />
          </div>
          <label htmlFor="age" className="mt-6 flex items-baseline justify-between font-medium">
            Age
            <output htmlFor="age" className="text-3xl font-bold tracking-[-0.03em] tabular-nums">
              {ageText}
            </output>
          </label>
          <input
            id="age"
            type="range"
            min={renewing ? 1 : 0}
            max={MAX_AGE}
            value={age}
            aria-valuetext={age === 0 ? "Under 1 year old" : `${age} years old`}
            onChange={(event) => setAge(Number(event.target.value))}
            className="h-11 w-full cursor-pointer accent-palm"
          />

          <div aria-live="polite" className="mt-5 border-t border-line pt-6 sm:min-h-56">
            <p className="text-2xl font-bold tracking-[-0.02em] text-balance">{title}</p>
            <p className="mt-2 max-w-[50ch] leading-relaxed text-pretty text-ink-soft">{text}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {needs.map((need) => (
                <li key={need} className="rounded-lg bg-mist px-3.5 py-2 text-[0.9375rem] font-medium">
                  {need}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-7">
            <WhatsAppButton
              message={`Hello! I’d like to ${renewing ? `renew the visa of my ${who}` : `sponsor my ${who}`}, aged ${ageText}. What do I need?`}
            >
              Ask about my {who}
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
