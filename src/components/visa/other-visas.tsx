import Image from "next/image";
import Link from "next/link";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { VISA_PAGES } from "@/lib/site";
import type { MemberId } from "@/components/sections/hero-data";

const STICKERS: Record<MemberId, string> = {
  spouse: "/stickers/newlyweds.webp",
  children: "/stickers/children.webp",
  parents: "/stickers/elderly-parents.webp",
};

/** Ends each visa page: ask us, or read about the rest of the family. */
export function OtherVisas({ current, message }: { current: MemberId; message: string }) {
  return (
    <section aria-labelledby="others-title" className="closing-sky px-5 pt-20 text-center sm:pt-28">
      <h2
        id="others-title"
        className="text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.05] font-bold tracking-[-0.035em] text-balance"
      >
        Anyone else coming?
      </h2>
      <p className="mx-auto mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
        Bring them together and you open the family file once. Tell us who, and we’ll check
        whether you qualify for free.
      </p>
      <div className="mt-8 flex justify-center">
        <WhatsAppButton message={message}>Ask us on WhatsApp</WhatsAppButton>
      </div>
      <ul className="mx-auto mt-12 flex max-w-2xl justify-center gap-4 overflow-hidden pt-2 sm:gap-14">
        {VISA_PAGES.filter(({ id }) => id !== current).map(({ id, label, href }) => (
          <li key={id} className="flex-1 sm:flex-none">
            <Link href={href} className="group flex h-full flex-col items-center justify-between rounded-t-2xl focus-visible:-outline-offset-2">
              <span className="flex min-h-11 items-center font-semibold underline decoration-ink/25 underline-offset-4 transition-colors duration-150 group-hover:decoration-ink sm:text-lg">
                {label} visa
              </span>
              <Image
                src={STICKERS[id]}
                alt=""
                width={448}
                height={448}
                className="sticker h-auto! max-w-56 translate-y-5 transition-transform duration-200 ease-out motion-safe:group-hover:translate-y-2"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
