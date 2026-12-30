import { formatMonth, toDay, type Day } from "@/lib/days";
import type { MemberId } from "./hero-data";

// Planning allowances, checked December 2026. Confirm with GDRFA / ICP before launch.
/** Home-country attestation, set by the business. Published estimates run from 3 to 10 weeks. */
export const ATTEST_DAYS = 14;
/** GDRFA quotes 48 hours for the permit. The rest covers MOFA, translation and corrections. */
export const PERMIT_DAYS = 14;
/** The permit has to be used within 60 days of issue. */
export const PERMIT_VALID_DAYS = 60;
/** Time allowed after landing to finish the residence visa. */
export const RESIDENCE_DAYS = 60;

/** How far ahead the plane can go, and how much time the strip shows. */
export const MAX_AHEAD = 180;
export const AXIS_DAYS = MAX_AHEAD + RESIDENCE_DAYS;

export type Paperwork = {
  /** Completes "I’d like my … to land" */
  who: string;
  /** Completes "The … is already attested" */
  certificate: string;
  sticker: string;
  /** Step 1, in words a first-timer knows. */
  attestTitle: string;
  attestExtra?: string;
  /** What turns the entry permit into a residence visa. */
  residence: string;
};

export const PAPERWORK: Record<MemberId, Paperwork> = {
  spouse: {
    who: "spouse",
    certificate: "marriage certificate",
    sticker: "/stickers/marriage-certificate.webp",
    attestTitle: "Get your marriage certificate attested",
    residence: "They take a medical test and get an Emirates ID, the UAE identity card.",
  },
  children: {
    who: "children",
    certificate: "birth certificate",
    sticker: "/stickers/birth-certificate.webp",
    attestTitle: "Get their birth certificates attested",
    residence:
      "They get an Emirates ID, the UAE identity card. Anyone 18 or over also takes a medical test.",
  },
  parents: {
    who: "parents",
    certificate: "birth certificate",
    sticker: "/stickers/birth-certificate.webp",
    attestTitle: "Get your own birth certificate attested",
    attestExtra: "You’ll also need proof that they depend on you.",
    residence: "They take a medical test and get an Emirates ID, the UAE identity card.",
  },
};

// Landing a week before the day people plan around. Past ones drop off, so
// add new years here. Eid follows the moon sighting and can move by a day.
export const OCCASIONS: { label: string; landing: Day }[] = [
  { label: "A week before Eid al-Fitr", landing: toDay(2027, 3, 3) },
  { label: "A week before Eid al-Adha", landing: toDay(2027, 5, 9) },
];

export function leadDays(attested: boolean): number {
  return PERMIT_DAYS + (attested ? 0 : ATTEST_DAYS);
}

export function planFor(landing: Day, attested: boolean) {
  return {
    start: landing - leadDays(attested),
    permitOpens: landing - PERMIT_VALID_DAYS,
    permitBy: landing - PERMIT_DAYS,
    landing,
    residenceBy: landing + RESIDENCE_DAYS,
  };
}

/** The first of every month on the strip. */
export function monthsFrom(start: Day): { day: Day; label: string }[] {
  const date = new Date(start * 86_400_000);
  const months = [];
  for (let i = 1; ; i++) {
    const day = toDay(date.getUTCFullYear(), date.getUTCMonth() + 1 + i, 1);
    if (day >= start + AXIS_DAYS) return months;
    months.push({ day, label: formatMonth(day) });
  }
}
