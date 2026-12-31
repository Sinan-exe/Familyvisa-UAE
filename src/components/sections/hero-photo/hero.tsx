"use client";

import { useState } from "react";
import { Calculator, Check, MessageCircle } from "lucide-react";
import { useSiteData } from "@/components/site-data-provider";
import { GENERAL_QUESTION, whatsappLink } from "@/lib/site";
import { FamilyPhoto } from "./family-photo";
import { MEMBERS, type MemberId } from "./hero-data";

export function Hero() {
  const { info } = useSiteData();
  const [selected, setSelected] = useState<MemberId>("spouse");
  const [touched, setTouched] = useState(false);

  function select(id: MemberId) {
    setSelected(id);
    setTouched(true);
  }

  return (
    <section aria-labelledby="hero-title" className="pb-16">
      <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-6 px-5 pt-6 pb-9 md:px-8 lg:grid-cols-[1.7fr_1fr] lg:items-end">
        <h1
          id="hero-title"
          className="text-[clamp(2.375rem,4.3vw,3.75rem)] leading-[1.06] font-medium tracking-[-0.035em] text-balance"
        >
          Bring your family to live with you in the UAE
        </h1>
        <div>
          <p className="max-w-[46ch] text-[1.0625rem] leading-relaxed font-light text-ink-soft text-pretty">
            See what you need to sponsor a family visa for your spouse, children
            or parents, then estimate the government fees. No{" "}
            <span className="whitespace-nowrap">sign-up</span> needed.
          </p>
          <a
            href={whatsappLink(info.whatsapp, GENERAL_QUESTION)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg font-medium text-palm underline decoration-line decoration-2 underline-offset-[6px] transition-[text-decoration-color] duration-150 hover:decoration-palm"
          >
            <MessageCircle size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
            Ask us on WhatsApp
          </a>
        </div>
      </div>

      <FamilyPhoto selected={selected} touched={touched} onSelect={select} />

      <div className="relative mx-auto -mt-6 max-w-7xl px-3 md:-mt-10 md:px-8 lg:-mt-[6.5rem]">
        <div className="grid gap-x-10 gap-y-7 rounded-3xl border border-transparent bg-white p-5 shadow-(--shadow-panel) md:p-7 lg:grid-cols-[1fr_auto] lg:items-end xl:grid-cols-[1fr_1.9fr_auto] xl:items-center">
          <fieldset>
            <legend className="mb-3 font-medium">Who are you sponsoring?</legend>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-mist p-1">
              {MEMBERS.map(({ id, label }) => (
                <label
                  key={id}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-xl px-3 text-[0.9375rem] text-ink-soft transition-[background-color,color] duration-150 hover:text-ink has-checked:bg-palm has-checked:font-medium has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-palm"
                >
                  <input
                    type="radio"
                    name="sponsoring"
                    value={id}
                    checked={selected === id}
                    onChange={() => select(id)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* All answers share one grid cell, so switching never moves the page. */}
          <div
            className="grid lg:order-last lg:col-span-2 xl:order-none xl:col-span-1"
            aria-live="polite"
          >
            {MEMBERS.map((member) => (
              <div
                key={member.id}
                className={`col-start-1 row-start-1 grid gap-x-8 gap-y-5 transition-[opacity,visibility] duration-200 ease-out sm:grid-cols-2 ${
                  member.id === selected ? "opacity-100" : "invisible opacity-0"
                }`}
              >
                <div>
                  <p className="text-sm text-ink-soft">Minimum monthly salary</p>
                  <p className="mt-1 text-[1.75rem] leading-tight font-medium tracking-tight tabular-nums">
                    AED {member.salary}
                  </p>
                  <p className="mt-1.5 text-sm leading-normal font-light text-ink-soft text-pretty">
                    {member.salaryNote}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-ink-soft">Documents to prepare</p>
                  <ul className="mt-2 space-y-1.5 text-[0.9375rem] leading-normal">
                    {member.documents.map((document) => (
                      <li key={document} className="flex gap-2">
                        <Check
                          size={16}
                          strokeWidth={2}
                          absoluteStrokeWidth
                          aria-hidden
                          className="mt-1 shrink-0 text-palm"
                        />
                        {document}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* TODO: point at the calculator once that section exists. */}
          <a
            href="#calculator"
            className="flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-palm ps-5 pe-6 font-medium whitespace-nowrap text-white transition-[background-color,scale] duration-150 ease-out hover:bg-palm-deep active:scale-[0.97]"
          >
            <Calculator size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
            Estimate my cost
          </a>
        </div>
      </div>
    </section>
  );
}
