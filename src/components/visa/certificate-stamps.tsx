"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Segmented } from "@/components/segmented";
import { WhatsAppButton } from "@/components/whatsapp-button";

const PLACES = [
  { id: "abroad", label: "Abroad" },
  { id: "court", label: "UAE court" },
  { id: "embassy", label: "Embassy" },
] as const;

type Place = (typeof PLACES)[number]["id"];
type Stamp = { id: string; title: string; text: string; ink: string; look: string };

const HOME: Stamp = {
  id: "home",
  title: "Your home country’s stamp",
  text: "Usually the foreign ministry of the country where you married. Some ask for a notary or local office first.",
  ink: "#2b4c9b",
  look: "rounded-full size-22 sm:size-32 top-[42%] left-[6%] -rotate-12",
};
const UAE_EMBASSY: Stamp = {
  id: "uae-embassy",
  title: "The UAE embassy there",
  text: "It confirms the first stamp is real, so it has to come second.",
  ink: "#8a3a7c",
  look: "rounded-lg h-15 w-24 sm:h-22 sm:w-36 top-[71%] left-[30%] rotate-6",
};
const MOFA: Stamp = {
  id: "mofa",
  title: "The UAE foreign ministry (MOFA)",
  text: "The last stamp, added in the UAE. We can do this one for you.",
  ink: "#07803a",
  look: "rounded-full size-22 sm:size-32 top-[42%] left-[57%] rotate-[14deg]",
};

const STAMPS: Record<Place, Stamp[]> = {
  abroad: [HOME, UAE_EMBASSY, MOFA],
  court: [],
  embassy: [{ ...MOFA, text: "It confirms your embassy’s signature. We can do this one for you." }],
};

const SUMMARY: Record<Place, string> = {
  abroad: "I married outside the UAE",
  court: "I married in a UAE court",
  embassy: "I married at my country’s embassy in the UAE",
};

export function CertificateStamps() {
  const [place, setPlace] = useState<Place>("abroad");
  const [arabic, setArabic] = useState(false);
  const stamps = STAMPS[place];
  const jobs = stamps.length + (arabic ? 0 : 1);

  const message = `Hello! ${SUMMARY[place]}. My certificate is ${arabic ? "already" : "not"} in Arabic. Can you check which stamps it needs for a spouse visa?`;

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.35, bounce: 0 }}>
      <section aria-labelledby="stamps-title" className="px-5 pt-24 pb-20 sm:pt-32 sm:pb-28">
        <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
          <div className="lg:col-start-2">
            <h2
              id="stamps-title"
              className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
            >
              Which stamps does your marriage certificate need?
            </h2>
            <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
              It’s the one paper that can hold up a spouse visa. The stamps, called attestation, prove
              it’s real, and they have to be collected in order.
            </p>
          </div>

          <div
            aria-hidden
            className="relative mx-auto aspect-[4/5] w-full max-w-72 self-center rounded-[2.25rem] bg-[#fbdcd3] sm:max-w-112 lg:col-start-1 lg:row-span-2 lg:row-start-1"
          >
            <AnimatePresence initial={false}>
              {!arabic && (
                <motion.div
                  key="translation"
                  initial={{ opacity: 0, x: -24, rotate: 0 }}
                  animate={{ opacity: 1, x: 0, rotate: 4 }}
                  exit={{ opacity: 0, x: -24, rotate: 0 }}
                  className="note absolute inset-x-8 top-6 bottom-10 rounded-md bg-[#fff6e3] sm:inset-x-12 sm:top-9 sm:bottom-14"
                >
                  <p lang="ar" dir="rtl" className="px-4 pt-2 text-lg sm:pt-3 sm:text-xl font-semibold text-[#8b5a10]">
                    ترجمة قانونية
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="note absolute inset-x-7 top-17 bottom-7 rounded-md bg-white p-3 sm:inset-x-11 sm:top-24 sm:bottom-10">
              <div className="h-full rounded-sm border-2 border-double border-[#d9b56a] px-3 pt-4 text-center sm:pt-8">
                <p className="text-lg font-bold tracking-[-0.02em] sm:text-2xl">Marriage certificate</p>
                <div className="mx-auto mt-5 h-2 w-3/4 rounded-full bg-ink/10" />
                <div className="mx-auto mt-3 h-2 w-1/2 rounded-full bg-ink/10" />
                <div className="mx-auto mt-3 h-2 w-2/3 rounded-full bg-ink/10" />
              </div>
              <AnimatePresence initial={false}>
                {stamps.map(({ id, ink, look }, index) => (
                  <motion.div
                    key={id}
                    initial={{ opacity: 0, scale: 1.35 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", duration: 0.3, bounce: 0, delay: index * 0.08 }}
                    className="absolute inset-0 mix-blend-multiply"
                  >
                    <div
                      className={`absolute flex items-center justify-center border-3 p-1 ${look}`}
                      style={{ color: ink, borderColor: ink }}
                    >
                      <div className="flex size-full items-center justify-center rounded-[inherit] border border-current text-4xl font-bold sm:text-5xl">
                        {index + 1}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div>
            <p className="mb-3 font-medium">Where did you marry?</p>
            <Segmented
              legend="Where did you marry?"
              name="married-in"
              options={PLACES}
              value={place}
              onChange={setPlace}
            />
            <label className="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={arabic}
                onChange={(event) => setArabic(event.target.checked)}
                className="size-5 shrink-0 cursor-pointer accent-palm"
              />
              It’s already in Arabic
            </label>

            <div aria-live="polite" className="mt-6 border-t border-line pt-6 lg:min-h-96">
              <p className="text-2xl font-bold tracking-[-0.02em]">
                {jobs === 0
                  ? "It should be ready to use"
                  : stamps.length === 0
                    ? "Just a translation"
                    : `${stamps.length === 1 ? "1 stamp" : `${stamps.length} stamps`}${arabic ? "" : " and a translation"}`}
              </p>
              {stamps.length === 0 && (
                <p className="mt-2 max-w-[48ch] leading-relaxed text-pretty text-ink-soft">
                  A UAE court certificate normally needs no embassy stamps. Send us a photo and we’ll
                  make sure.
                </p>
              )}
              <ol className="mt-4 grid gap-4">
                {stamps.map(({ id, title, text, ink }, index) => (
                  <Job key={id} number={index + 1} ink={ink} title={title} text={text} />
                ))}
                {!arabic && (
                  <Job
                    number={stamps.length + 1}
                    ink="#8b5a10"
                    title="A legal translation into Arabic"
                    text="Done last, so the stamps get translated too. We arrange it with a certified translator."
                  />
                )}
              </ol>
            </div>
            <div className="mt-7">
              <WhatsAppButton message={message}>Send us a photo of it</WhatsAppButton>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

function Job({ number, ink, title, text }: { number: number; ink: string; title: string; text: string }) {
  return (
    <li className="flex gap-4">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-bold tabular-nums"
        style={{ color: ink, borderColor: ink }}
      >
        {number}
      </span>
      <div>
        <h3 className="pt-1 font-semibold">{title}</h3>
        <p className="mt-0.5 max-w-[48ch] text-[0.9375rem] leading-normal text-pretty text-ink-soft">{text}</p>
      </div>
    </li>
  );
}
