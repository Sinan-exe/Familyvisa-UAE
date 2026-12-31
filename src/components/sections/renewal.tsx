"use client";

import { useState } from "react";
import Image from "next/image";
import { CalendarPlus } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { downloadCalendar, formatFull, toDay, type Day } from "@/lib/days";
import { useToday } from "@/lib/use-today";
import { useSiteData } from "@/components/site-data-provider";
import { formatAed } from "./fees";

/** Renewals are filed in the last 30 days before the visa runs out. */
const WINDOW_DAYS = 30;

const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

function parse(value: string): Day | null {
  const [year, month, date] = value.split("-").map(Number);
  // Half-typed years arrive as 0002, 0020 and so on.
  return year > 2000 ? toDay(year, month, date) : null;
}

/** `whose` turns it into the first step of a relative’s own page, where the cost is shown further down. */
export function Renewal({
  whose,
  sticker = "/stickers/father-daughter.webp",
}: {
  whose?: string;
  sticker?: string;
}) {
  const { fees } = useSiteData();
  const child = fees.emiratesId + fees.residence;
  const adult = child + fees.medical;
  const today = useToday();
  const [value, setValue] = useState("");
  const expiry = parse(value);
  const known = expiry !== null && today !== null;
  const left = known ? expiry - today : 0;
  const start = known ? expiry - WINDOW_DAYS : 0;
  const later = known && start > today;

  const what = whose ? `my ${whose} visa` : "a family visa";
  const message = known
    ? `Hello! I’d like to renew ${what} that ${left < 0 ? "expired" : "expires"} on ${formatFull(expiry)}. What do you need from me?`
    : `Hello! I’d like to renew ${what}. What do you need from me?`;

  return (
    <section id="renew-visa" aria-labelledby="renew-title" className={`scroll-mt-6 px-5 pb-20 sm:pb-28 ${whose ? "pt-24 sm:pt-32" : ""}`}>
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 overflow-hidden rounded-[1.75rem] bg-[#fdeed6] p-7 sm:rounded-[2.25rem] sm:p-14 lg:grid-cols-2">
        <div>
          <h2
            id="renew-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            {whose ? "When should you start?" : "Already here? Don’t let it run out."}
          </h2>
          <p className="mt-4 max-w-[44ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
            {whose ? (
              "Tell us when the visa runs out. We’ll give you the date renewals open and a reminder for your calendar."
            ) : (
              <>
                Renewing takes 3 to 5 working days. It costs AED {formatAed(child)} for a child, or AED{" "}
                {formatAed(adult)} for anyone 18 or over, plus our AED {fees.service} service charge.
              </>
            )}
          </p>
          <label htmlFor="expiry" className="mt-8 block font-medium">
            When does their visa expire?
          </label>
          <input
            id="expiry"
            type="date"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-describedby="expiry-hint"
            className="mt-2 h-13 w-full max-w-72 rounded-2xl border border-ink/15 bg-white px-4 text-lg"
          />
          <p id="expiry-hint" className="mt-2 text-[0.9375rem] text-ink-soft">
            You’ll find it on their Emirates ID or in the UAE Pass app.
          </p>
        </div>

        <div aria-live="polite" className="flex min-h-64 flex-col justify-center">
          {known ? (
            <>
              <p className="text-[clamp(1.5rem,3vw,2.25rem)] leading-tight font-bold tracking-[-0.025em] text-balance">
                {left < 0
                  ? `It expired ${days(-left)} ago.`
                  : later
                    ? `Start on ${formatFull(start)}.`
                    : left === 0
                      ? "It expires today."
                      : `Start now. You have ${days(left)} left.`}
              </p>
              <p className="mt-3 max-w-[42ch] leading-relaxed text-pretty text-ink-soft">
                {left < 0
                  ? "Overstay fines can add up daily, so message us today and we’ll check where you stand."
                  : later
                    ? `That’s ${WINDOW_DAYS} days before it runs out, which is when renewals open.`
                    : "Renewals are already open for this visa."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <WhatsAppButton message={message}>Renew with us</WhatsAppButton>
                {later && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadCalendar("uae-visa-renewal.ics", [
                        { day: start, title: "Start renewing the family visa" },
                        { day: expiry, title: "Family visa expires" },
                      ])
                    }
                    className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-white ps-5 pe-6 font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-white/60 active:scale-[0.97]"
                  >
                    <CalendarPlus size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
                    Remind me
                  </button>
                )}
              </div>
            </>
          ) : (
            <Image
              src={sticker}
              alt=""
              width={560}
              height={560}
              className="sticker mx-auto size-64! sm:size-72!"
            />
          )}
        </div>
      </div>
    </section>
  );
}
