import Link from "next/link";
import { formatAed, receiptFor, totalOf, type Trip } from "@/components/sections/fees";
import { getSiteData } from "@/lib/site-data";

export type Step = { title: string; text: string; time: string };

export async function StepsAndCost({
  steps,
  receiptTitle,
  trip,
  others,
  note,
}: {
  steps: Step[];
  receiptTitle: string;
  trip: Trip;
  /** The same estimate for other situations. */
  others: { label: string; trip: Trip }[];
  note: string;
}) {
  const { fees } = await getSiteData();
  const total = (someTrip: Trip) => `AED ${formatAed(totalOf(receiptFor(someTrip, fees)))}`;

  return (
    <section aria-labelledby="steps-title" className="bg-mist px-5 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-start gap-x-16 gap-y-14 lg:grid-cols-[1fr_26rem]">
        <div>
          <h2
            id="steps-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            What happens, in order
          </h2>
          <ol className="mt-9">
            {steps.map(({ title, text, time }, index) => (
              <li key={title} className="relative flex gap-5 pb-9 last:pb-0">
                {index < steps.length - 1 && (
                  <span aria-hidden className="absolute top-10 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-palm/20" />
                )}
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-palm font-semibold text-white tabular-nums"
                >
                  {index + 1}
                </span>
                <div className="pt-1">
                  <h3 className="text-xl font-semibold tracking-[-0.015em] text-balance">{title}</h3>
                  <p className="mt-1.5 max-w-[52ch] leading-relaxed text-pretty text-ink-soft">{text}</p>
                  <p className="mt-1.5 font-medium text-palm-deep">{time}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="receipt-shadow">
          <div className="receipt px-7 pt-9 pb-12 sm:px-9">
            <h2 className="text-xl font-bold tracking-[-0.02em]">What it costs</h2>
            <p className="mt-1 text-[0.9375rem] text-ink-soft">{receiptTitle}</p>
            <ul className="mt-6 border-t-2 border-dashed border-line pt-3">
              {receiptFor(trip, fees).map(({ id, label, hint, each, count }) => (
                <li key={id} className="flex justify-between gap-4 py-2.5">
                  <div>
                    <p className="font-medium">
                      {label}
                      {count > 1 && (
                        <span className="font-normal text-ink-soft tabular-nums">
                          {" "}
                          {formatAed(each)} × {count}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-ink-soft">{hint}</p>
                  </div>
                  <p className="font-medium tabular-nums">{formatAed(each * count)}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-baseline justify-between border-t-2 border-dashed border-line pt-5">
              <span className="text-lg font-bold">Total</span>
              <span className="text-3xl font-bold tracking-[-0.03em] tabular-nums">{total(trip)}</span>
            </p>
            {others.length > 0 && (
              <dl className="mt-6 grid gap-2.5 rounded-2xl bg-mist p-4 text-[0.9375rem]">
                {others.map(({ label, trip: other }) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-pretty text-ink-soft">{label}</dt>
                    <dd className="font-medium whitespace-nowrap tabular-nums">{total(other)}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-5 text-sm leading-relaxed text-pretty text-ink-soft">
              {note} Our AED {fees.service} service charge is included.
            </p>
            <Link
              href="/#calculator"
              className="mt-3 inline-flex min-h-11 items-center font-medium text-palm-deep underline decoration-palm/30 underline-offset-4 transition-colors duration-150 hover:decoration-palm"
            >
              Work it out for your family
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
