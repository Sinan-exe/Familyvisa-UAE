"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { KindSwitch, useKind, type Kind } from "./visa-kind";

export type HeroCopy = {
  title: string;
  /** The whole visa in one or two sentences. */
  answer: ReactNode;
  note: string;
  message: string;
  action: string;
};

export function VisaHero({
  copy,
  tint,
  sticker,
  prop,
}: {
  copy: Record<Kind, HeroCopy>;
  /** Background colour, also shown behind the header. */
  tint: string;
  sticker: string;
  prop: string;
}) {
  const { title, answer, note, message, action } = copy[useKind().kind];

  return (
    <section aria-labelledby="visa-title" className="relative px-5 pt-5 sm:pt-8">
      <div
        aria-hidden
        className="absolute inset-x-0 -top-24 bottom-0 -z-10 rounded-b-[2rem] sm:rounded-b-[3.5rem]"
        style={{ background: tint }}
      />
      <div className="mx-auto grid max-w-6xl items-end gap-x-10 gap-y-4 lg:grid-cols-[1fr_25rem]">
        <div className="pb-6 lg:pb-20">
          <KindSwitch />
          <h1
            id="visa-title"
            className="mt-7 max-w-[13ch] text-[clamp(2.5rem,7vw,5rem)] leading-none font-bold tracking-[-0.045em] text-balance"
          >
            {title}
          </h1>
          <p className="mt-6 max-w-[34ch] text-[clamp(1.25rem,2.3vw,1.625rem)] leading-[1.6] font-medium tracking-[-0.015em] text-ink-soft">
            {answer}
          </p>
          <p className="mt-4 max-w-[52ch] leading-relaxed text-pretty text-ink-soft">{note}</p>
          <div className="mt-7">
            <WhatsAppButton message={message}>{action}</WhatsAppButton>
          </div>
        </div>
        <div aria-hidden className="relative mx-auto w-full max-w-84 translate-y-6 sm:max-w-100">
          <Image
            src={sticker}
            alt=""
            width={800}
            height={800}
            preload
            className="sticker sticker-in h-auto!"
          />
          <Image
            src={prop}
            alt=""
            width={256}
            height={256}
            className="sticker sticker-in absolute -top-4 -left-4 size-24! -rotate-12 sm:-top-8 sm:-left-14 sm:size-32!"
          />
        </div>
      </div>
    </section>
  );
}
