import Image from "next/image";
import { Star } from "lucide-react";
import { site } from "@/lib/site";

// Rating and count read from the Google listing on 30 December 2026. Update them together.
const RATING = { score: 4.6, count: 62 };

// Word for word from the Google reviews of Arab First Business Consultants. An ellipsis marks a cut.
const FEATURED = {
  name: "Khalfan Akbar",
  text: "Very good and helpful staff! They provide excellent service and deal with all kinds of services at very reasonable rates. Highly recommended!",
};

const REVIEWS = [
  {
    name: "RaYaaN ShaikH",
    text: "…you team out performed the market in completing the paperwork that was stuck from 2 months. Lovely customer service and timely response.…",
  },
  {
    name: "Rakesh Shivade",
    text: "…Professional team, quick response, and very helpful service. Highly recommended for business setup and related services in Dubai.",
  },
  {
    name: "Abdul Sohail",
    text: "The Arab first stuff provide me excellent service iam very thankful to jaisal sir for his kindness and the way he co-operate with me.😍…",
  },
];

const GLASS =
  "rounded-3xl border border-white/15 bg-ink/60 text-white backdrop-blur-xl backdrop-saturate-150";

export function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center text-center">
          <h2
            id="reviews-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            What people say on Google
          </h2>
          <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[1.0625rem] text-ink-soft">
            <span className="text-2xl font-bold tracking-[-0.02em] text-ink">{RATING.score}</span>
            <span aria-hidden className="relative block w-fit">
              <Stars className="text-line" />
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${(RATING.score / 5) * 100}%` }}
              >
                <Stars className="text-[#f0a92e]" />
              </span>
            </span>
            <span>out of 5, from {RATING.count} reviews</span>
          </p>
        </div>

        <div className="relative isolate mt-10 overflow-hidden rounded-[1.75rem] bg-ink p-3 pt-48 sm:rounded-[2.25rem] sm:p-6 sm:pt-[27%]">
          <div className="absolute inset-x-0 top-0 -z-10 h-72 sm:aspect-[1556/612] sm:h-auto">
            <Image
              src="/images/family-dubai.webp"
              alt=""
              fill
              sizes="(min-width: 1200px) 1152px, (min-width: 640px) 100vw, 740px"
              className="mask-b-from-65% object-cover"
            />
          </div>

          <ul className="grid gap-3 sm:gap-5 md:grid-cols-3">
            <li className={`${GLASS} md:col-span-3`}>
              <figure className="flex flex-col items-center px-6 py-9 text-center sm:px-12 sm:py-12">
                <blockquote className="max-w-[36ch] text-[clamp(1.25rem,2.7vw,2rem)] leading-[1.3] font-semibold tracking-[-0.02em] text-balance">
                  “{FEATURED.text}”
                </blockquote>
                <Reviewer name={FEATURED.name} />
              </figure>
            </li>
            {REVIEWS.map(({ name, text }) => (
              <li key={name} className={GLASS}>
                <figure className="flex h-full flex-col justify-between p-6 sm:p-7">
                  <blockquote className="text-[1.0625rem] leading-relaxed text-pretty">
                    “{text}”
                  </blockquote>
                  <Reviewer name={name} />
                </figure>
              </li>
            ))}
          </ul>
        </div>

        <p className="mx-auto mt-7 max-w-[62ch] text-center leading-relaxed text-pretty text-ink-soft">
          familyvisauae.ae is the family visa service of {site.company.name}, so these cover the
          whole company.{" "}
          <a
            href={site.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-palm underline decoration-palm/35 underline-offset-4 transition-colors duration-150 hover:text-palm-deep hover:decoration-palm-deep"
          >
            Read all reviews on Google
          </a>
        </p>
      </div>
    </section>
  );
}

function Reviewer({ name }: { name: string }) {
  return (
    <figcaption className="mt-6 flex items-center gap-3 text-start">
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-highlight text-lg font-semibold text-ink"
      >
        {name[0]}
      </span>
      <span>
        <span className="block font-semibold">{name}</span>
        <span className="block text-[0.9375rem] text-white/75">Google review</span>
      </span>
    </figcaption>
  );
}

function Stars({ className }: { className: string }) {
  return (
    <span className={`flex w-max gap-0.5 ${className}`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={20} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
}
