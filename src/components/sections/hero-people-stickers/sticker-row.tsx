"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { MEMBERS, type MemberId } from "./hero-data";

// Still stickers either side of the middle one, forming a shallow arch. Phones drop
// the outer people and move the buildings into their place.
const SIDES = [
  { src: "/stickers/skyline.webp", place: "-translate-x-[246px] translate-y-[34px] sm:-translate-x-[346px] sm:translate-y-[52px] -rotate-6" },
  { src: "/stickers/father-daughter.webp", place: "-translate-x-[246px] translate-y-[34px] -rotate-3 max-sm:hidden" },
  { src: "/stickers/emirati-family.webp", place: "-translate-x-[146px] translate-y-[22px] rotate-3" },
  { src: "/stickers/husband-wife.webp", place: "translate-x-[146px] translate-y-[22px] -rotate-3" },
  { src: "/stickers/mother-baby.webp", place: "translate-x-[246px] translate-y-[34px] rotate-3 max-sm:hidden" },
  { src: "/stickers/sail-tower.webp", place: "translate-x-[246px] translate-y-[34px] sm:translate-x-[346px] sm:translate-y-[52px] rotate-6" },
];

/** Decorative: only the middle sticker changes, to show who is selected. */
export function StickerRow({ selected }: { selected: MemberId }) {
  return (
    <div
      aria-hidden
      className="flex h-30 items-center justify-center sm:h-40 lg:h-48"
    >
      <div className="relative size-0 scale-[0.6] max-[22.5rem]:scale-[0.52] sm:scale-[0.8] lg:scale-100">
        {SIDES.map(({ src, place }) => (
          <div key={src} className={`absolute -top-13 -left-13 size-26 ${place}`}>
            <Image
              src={src}
              alt=""
              width={208}
              height={208}
              loading="eager"
              className="sticker sticker-in"
            />
          </div>
        ))}

        {MEMBERS.map((member) => (
          <motion.div
            key={member.id}
            initial={false}
            animate={
              member.id === selected
                ? { opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }
                : { opacity: 0, scale: 0.8, rotate: -8, filter: "blur(6px)" }
            }
            transition={{
              type: "spring",
              duration: 0.6,
              bounce: 0.25,
              opacity: { duration: 0.25, ease: "easeOut" },
              filter: { duration: 0.25, ease: "easeOut" },
            }}
            className="absolute -top-25 -left-23 size-46"
          >
            <Image
              src={member.sticker}
              alt=""
              width={368}
              height={368}
              loading="eager"
              className="sticker sticker-in"
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
