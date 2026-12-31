"use client";

import { useState } from "react";
import Image from "next/image";
import { Segmented } from "@/components/segmented";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { DOCUMENTS, RENEWAL_DOCUMENTS, type Doc } from "./documents";
import { MEMBERS, type MemberId } from "./hero-data";

const HOLDING: Record<MemberId, string> = {
  spouse: "/stickers/holding-marriage-certificate.webp",
  children: "/stickers/holding-birth-certificate.webp",
  parents: "/stickers/holding-home.webp",
};

/** `only` fixes the list to one relative, for that relative’s own page. */
export function DocumentCheck({ only, renewing = false }: { only?: MemberId; renewing?: boolean }) {
  const [who, setWho] = useState<MemberId>(only ?? "spouse");
  const [have, setHave] = useState<ReadonlySet<string>>(new Set());

  const { yours, theirs } = (renewing ? RENEWAL_DOCUMENTS : DOCUMENTS)[who];
  const all = [...yours, ...theirs];
  const missing = all.filter(({ id }) => !have.has(id));
  const ready = all.length - missing.length;

  function toggle(id: string) {
    setHave((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  const message = missing.length
    ? `Hello! I’m preparing a family visa ${renewing ? "renewal " : ""}for my ${who}. I’m still missing: ${missing
        .map(({ label }) => label.toLowerCase())
        .join(", ")}. Can you help?`
    : `Hello! I have all the documents ${renewing ? "to renew the family visa" : "for the family visa"} of my ${who}. Can you check them and start the application?`;

  const group = (title: string, docs: Doc[]) => (
    <fieldset>
      <legend className="text-lg font-bold tracking-[-0.01em]">{title}</legend>
      <div className="mt-2">
        {docs.map(({ id, label, note }) => (
          <label
            key={id}
            className="group flex cursor-pointer gap-4 border-b border-line py-4"
          >
            <input
              type="checkbox"
              checked={have.has(id)}
              onChange={() => toggle(id)}
              className="mt-0.5 size-5.5 shrink-0 cursor-pointer accent-palm"
            />
            <span>
              <span className="block font-medium transition-colors duration-150 group-has-checked:text-palm-deep">
                {label}
              </span>
              <span className="mt-0.5 block text-[0.9375rem] leading-normal text-pretty text-ink-soft">
                {note}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <section id="documents" aria-labelledby="documents-title" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h2
              id="documents-title"
              className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
            >
              Which papers do you have?
            </h2>
            <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
              Tick them off. Phone photos are fine to start with.
            </p>
          </div>
          {!only && (
            <Segmented legend="Who is it for?" name="documents-for" options={MEMBERS} value={who} onChange={setWho} />
          )}
        </div>

        <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {group("From you", yours)}
          {group("From them", theirs)}
        </div>

        <div className="mt-10 flex flex-col items-center gap-x-8 gap-y-5 rounded-[1.75rem] bg-highlight/60 p-6 text-center sm:flex-row sm:px-9 sm:py-0 sm:text-start">
          <Image
            src={HOLDING[who]}
            alt=""
            width={288}
            height={288}
            className="sticker size-28! shrink-0 sm:-mt-6 sm:size-36!"
          />
          <div className="flex-1">
            <p aria-live="polite" className="text-2xl font-bold tracking-[-0.02em] tabular-nums">
              {missing.length === 0 ? "You have everything" : `${ready} of ${all.length} ready`}
            </p>
            <p className="mt-1 text-pretty text-ink-soft">
              {missing.length === 0
                ? "Send them over and we’ll check each one before we apply."
                : ready === 0
                  ? "Not sure about one? Ask us before you pay for anything."
                  : `Still to get: ${missing.map(({ label }) => label).join(", ")}.`}
            </p>
          </div>
          <WhatsAppButton message={message}>
            {missing.length === 0 ? renewing ? "Start my renewal" : "Start my application" : "Get help with these"}
          </WhatsAppButton>
        </div>
      </div>
    </section>
  );
}
