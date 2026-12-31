"use client";

import { useState } from "react";
import { receiptFor, totalOf, type Trip } from "@/components/sections/fees";
import { formatAed, type Fees } from "@/lib/site";
import { inputClass } from "./ui";

export type FeeRow = { id: keyof Fees; label: string; hint: string; amount: number };

const nobody = { spouse: 0, under18: 0, over18: 0, parents: 0 };
const EXAMPLES: { label: string; trip: Trip }[] = [
  { label: "Spouse, new visa", trip: { family: { ...nobody, spouse: 1 }, kind: "new", inside: false, hasFile: false } },
  { label: "Spouse, already here", trip: { family: { ...nobody, spouse: 1 }, kind: "new", inside: true, hasFile: false } },
  { label: "Spouse, renewal", trip: { family: { ...nobody, spouse: 1 }, kind: "renewal", inside: false, hasFile: true } },
  { label: "One child, new visa", trip: { family: { ...nobody, under18: 1 }, kind: "new", inside: false, hasFile: false } },
  { label: "Both parents, new visa", trip: { family: { ...nobody, parents: 2 }, kind: "new", inside: false, hasFile: false } },
];

const toNumber = (value: string) => Number(value.replace(/\D/g, ""));

export function PriceFields({ rows }: { rows: FeeRow[] }) {
  const [typed, setTyped] = useState(() => Object.fromEntries(rows.map(({ id, amount }) => [id, String(amount)])));
  const before = Object.fromEntries(rows.map(({ id, amount }) => [id, amount])) as Fees;
  const after = Object.fromEntries(rows.map(({ id }) => [id, toNumber(typed[id])])) as Fees;

  return (
    <div className="grid items-start gap-8 grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white px-5 sm:px-6">
        {rows.map(({ id, label, hint }) => (
          <li key={id} className="flex items-center justify-between gap-4 py-3.5">
            <label htmlFor={id} className="min-w-0">
              <span className="block font-medium">{label}</span>
              <span className="block text-sm text-ink-soft">{hint}</span>
            </label>
            <span className="flex shrink-0 items-center gap-2.5">
              <span className="text-ink-soft">AED</span>
              <input
                id={id}
                name={id}
                required
                inputMode="numeric"
                autoComplete="off"
                value={typed[id]}
                onChange={(event) => setTyped({ ...typed, [id]: event.target.value })}
                className={`${inputClass} w-28! text-end font-medium tabular-nums`}
              />
            </span>
          </li>
        ))}
      </ul>

      <div className="receipt-shadow lg:sticky lg:top-8">
        <div className="receipt px-6 pt-7 pb-10">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">What customers will see</h2>
          <ul className="mt-4 border-t-2 border-dashed border-line pt-2">
            {EXAMPLES.map(({ label, trip }) => {
              const old = totalOf(receiptFor(trip, before));
              const now = totalOf(receiptFor(trip, after));
              return (
                <li key={label} className="flex items-baseline justify-between gap-4 py-2">
                  <span className="text-ink-soft">{label}</span>
                  <span className="text-end tabular-nums">
                    {old !== now && <s className="me-2 text-sm text-ink-faint">{formatAed(old)}</s>}
                    <span className={`font-semibold ${old !== now ? "text-palm" : ""}`}>AED {formatAed(now)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
