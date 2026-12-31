"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calculator, MessageCircle } from "lucide-react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { TextMorph } from "torph/react";
import { useSiteData } from "@/components/site-data-provider";
import { fill, GENERAL_QUESTION, VISA_PAGES, whatsappLink } from "@/lib/site";
import { MEMBERS, type MemberId } from "./hero-data";
import { StickerRow } from "./sticker-row";

const MORPH = { duration: 500, ease: "cubic-bezier(0.23, 1, 0.32, 1)" };
const AUTOPLAY_MS = 3800;

/** Highlighted words whose sticker and text both morph when the choice changes. */
function Highlight({
  text,
  stickers,
  active,
}: {
  text: string;
  stickers: string[];
  active: string;
}) {
  return (
    <span className="highlight ps-[1.4em] relative inline-block whitespace-nowrap text-ink">
      <span aria-hidden className="absolute start-[0.2em] top-1/2 size-[1.05em] -translate-y-1/2">
        {stickers.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            width={128}
            height={128}
            loading="eager"
            className={`sticker sticker-swap absolute inset-0 ${
              src === active ? "" : "sticker-out"
            }`}
          />
        ))}
      </span>
      <TextMorph {...MORPH}>{text}</TextMorph>
    </span>
  );
}

export function Hero({ intro }: { intro: string }) {
  const data = useSiteData();
  const [selected, setSelected] = useState<MemberId>("spouse");
  const reduceMotion = useReducedMotion();
  const member = MEMBERS.find(({ id }) => id === selected)!;

  // Loops through the options for good. Choosing one restarts the timer from there.
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setTimeout(() => {
      const index = MEMBERS.findIndex(({ id }) => id === selected);
      setSelected(MEMBERS[(index + 1) % MEMBERS.length].id);
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, selected]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="hero-title"
        className="hero-sky relative overflow-x-clip px-5 pt-6 pb-20 text-center sm:pt-10"
      >
        <StickerRow selected={selected} onSelect={setSelected} />

        <h1
          id="hero-title"
          className="mt-5 text-[clamp(1.5rem,7.8vw,2.25rem)] leading-[1.42] font-bold tracking-[-0.03em] text-ink-faint sm:mt-6 sm:text-[clamp(2.25rem,4.4vw,3.5rem)] sm:leading-[1.44]"
        >
          <span className="block text-ink">
            Bring your{" "}
            <Highlight
              text={member.label}
              stickers={MEMBERS.map(({ sticker }) => sticker)}
              active={member.sticker}
            />{" "}
            <br className="sm:hidden" />
            to the UAE.
          </span>
          <span className="block">
            You’ll need a <br className="sm:hidden" />
            <Highlight
              text={member.need}
              stickers={MEMBERS.map(({ needSticker }) => needSticker)}
              active={member.needSticker}
            />
          </span>
          <span className="block">
            and a monthly salary <br className="sm:hidden" />
            from{" "}
            <Highlight
              text={fill(member.salary, data)}
              stickers={["/stickers/money.webp"]}
              active="/stickers/money.webp"
            />
            .
          </span>
        </h1>

        {/* Notes share one grid cell, so switching never moves the page. */}
        <div className="mt-4 grid text-[0.9375rem] leading-normal text-ink-soft">
          {MEMBERS.map(({ id, note }) => (
            <p
              key={id}
              className={`col-start-1 row-start-1 text-balance transition-[opacity,visibility] duration-300 ease-out ${
                id === selected ? "" : "invisible opacity-0"
              }`}
            >
              {fill(note, data)}
            </p>
          ))}
        </div>

        <p className="mx-auto mt-3 max-w-[50ch] text-[1.0625rem] leading-relaxed text-ink-soft text-pretty sm:text-lg">
          {intro}
        </p>

        <div className="mx-auto mt-7 flex max-w-md flex-col gap-2 rounded-[1.75rem] border border-transparent bg-white p-2 shadow-(--shadow-panel) sm:w-fit sm:max-w-none sm:flex-row sm:rounded-full">
          <fieldset className="grid grid-cols-3">
            <legend className="sr-only">Who are you sponsoring?</legend>
            {MEMBERS.map(({ id, label }) => (
              <label
                key={id}
                className="flex min-h-12 cursor-pointer items-center justify-center rounded-full px-5 text-[0.9375rem] text-ink-soft capitalize transition-[background-color,color] duration-150 hover:text-ink has-checked:bg-highlight has-checked:font-medium has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-palm"
              >
                <input
                  type="radio"
                  name="sponsoring"
                  value={id}
                  checked={selected === id}
                  onChange={() => setSelected(id)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </fieldset>
          <a
            href="#calculator"
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-palm ps-5 pe-6 font-medium whitespace-nowrap text-white transition-[background-color,scale] duration-150 ease-out hover:bg-palm-deep active:scale-[0.97]"
          >
            <Calculator size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
            Estimate my cost
          </a>
        </div>

        <p className="mt-6 text-[0.9375rem] text-ink-soft">
          Read the full guide:{" "}
          {VISA_PAGES.map(({ id, label, href }) => (
            <Link
              key={id}
              href={href}
              className="inline-flex min-h-11 items-center px-2 font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
            >
              {label}
            </Link>
          ))}
        </p>

        <a
          href={whatsappLink(data.info.whatsapp, GENERAL_QUESTION)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:text-ink"
        >
          <MessageCircle size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
          Have a question? Ask us on WhatsApp
        </a>
      </section>
    </MotionConfig>
  );
}
