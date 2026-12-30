"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { MEMBERS, type MemberId } from "./hero-data";

const SPRING = { type: "spring", duration: 0.7, bounce: 0.22 } as const;

// Offsets in px from the middle of the row, forming a shallow arch.
const PROPS = [
  { src: "/stickers/skyline.webp", x: -322, y: 46, rotate: -8, edge: true },
  { src: "/stickers/suitcase.webp", x: -234, y: 30, rotate: 5, edge: false },
  { src: "/stickers/passport.webp", x: 234, y: 30, rotate: -4, edge: false },
  { src: "/stickers/plane.webp", x: 322, y: 46, rotate: 7, edge: true },
];

// Where a person sits, by how many places they are after the selected one.
const SEATS = [
  { x: 0, y: -6, scale: 1, rotate: 0, zIndex: 2 },
  { x: 140, y: 20, scale: 0.52, rotate: 6, zIndex: 1 },
  { x: -140, y: 20, scale: 0.52, rotate: -6, zIndex: 1 },
];

/** Decorative shortcut: the radio buttons below the headline are the real control. */
export function StickerRow({
  selected,
  onSelect,
}: {
  selected: MemberId;
  onSelect: (id: MemberId) => void;
}) {
  const selectedIndex = MEMBERS.findIndex((member) => member.id === selected);

  return (
    <div aria-hidden className="flex h-30 items-center justify-center sm:h-48">
      <div className="relative size-0 scale-[0.6] max-[22.5rem]:scale-[0.52] sm:scale-100">
        {PROPS.map(({ src, x, y, rotate, edge }) => (
          <motion.div
            key={src}
            initial={false}
            animate={{ x, y, rotate }}
            className={`absolute -top-12 -left-12 size-24 ${edge ? "hidden sm:block" : ""}`}
          >
            <Image
              src={src}
              alt=""
              width={192}
              height={192}
              loading="eager"
              className="sticker sticker-in"
            />
          </motion.div>
        ))}

        {MEMBERS.map((member, index) => {
          const { zIndex, ...seat } =
            SEATS[(index - selectedIndex + MEMBERS.length) % MEMBERS.length];
          return (
            <motion.button
              key={member.id}
              type="button"
              tabIndex={-1}
              onClick={() => onSelect(member.id)}
              initial={false}
              animate={seat}
              transition={SPRING}
              style={{ zIndex }}
              className="absolute -top-23 -left-23 size-46 cursor-pointer rounded-3xl"
            >
              <Image
                src={member.sticker}
                alt=""
                width={368}
                height={368}
                loading="eager"
                className="sticker sticker-in"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
