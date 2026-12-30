import Image from "next/image";
import { WhatsAppButton } from "@/components/whatsapp-button";

const ARRIVALS = [
  { src: "/stickers/grandparents.webp", className: "max-sm:hidden -rotate-6 translate-y-4" },
  { src: "/stickers/children.webp", className: "-rotate-2 translate-y-5" },
  { src: "/stickers/newlyweds.webp", className: "rotate-2 translate-y-4" },
  { src: "/stickers/mother-baby.webp", className: "max-sm:hidden rotate-6 translate-y-4" },
];

export function Closing() {
  return (
    <section aria-labelledby="closing-title" className="closing-sky px-5 pt-20 text-center sm:pt-28">
      <h2
        id="closing-title"
        className="text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.05] font-bold tracking-[-0.035em] text-balance"
      >
        So, who’s coming?
      </h2>
      <p className="mx-auto mt-5 max-w-[44ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
        Tell us on WhatsApp. We’ll check whether you qualify, for free, and tell you what to do first.
      </p>
      <div className="mt-8 flex justify-center">
        <WhatsAppButton message="Hello! I’d like to bring my family to the UAE. Can you check if I qualify?">
          Check if I qualify
        </WhatsAppButton>
      </div>
      <div aria-hidden className="mt-12 flex justify-center gap-2 overflow-hidden pt-4 sm:gap-4">
        {ARRIVALS.map(({ src, className }) => (
          <div key={src} className={`size-40 sm:size-52 ${className}`}>
            <Image src={src} alt="" width={416} height={416} className="sticker" />
          </div>
        ))}
      </div>
    </section>
  );
}
