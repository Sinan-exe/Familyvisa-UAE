"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { MEMBERS, PHOTO, type MemberId } from "./hero-data";

// 35:45, the proportions of a passport photo.
const FRAME = { width: 116, height: 149, radius: 10 };

const toOffset = (point: { x: number; y: number }) => ({
  x: point.x - FRAME.width / 2,
  y: point.y - FRAME.height / 2,
});

export function FamilyPhoto({
  selected,
  touched,
  onSelect,
}: {
  selected: MemberId;
  touched: boolean;
  onSelect: (id: MemberId) => void;
}) {
  const reduceMotion = useReducedMotion();
  const { faces } = MEMBERS.find((member) => member.id === selected)!;

  const transition = reduceMotion
    ? { duration: 0 }
    : {
        type: "spring" as const,
        duration: 0.6,
        bounce: 0.12,
        // Let visitors see the photo before the frame first leaves the sponsor.
        delay: touched ? 0 : 0.7,
      };

  const frames = (props: React.SVGProps<SVGRectElement>) =>
    faces.map((face, index) => (
      <motion.g
        key={index}
        initial={toOffset(PHOTO.sponsor)}
        animate={toOffset(face)}
        transition={transition}
      >
        <rect width={FRAME.width} height={FRAME.height} rx={FRAME.radius} {...props} />
      </motion.g>
    ));

  return (
    <div className="relative aspect-[13/10] w-full overflow-hidden bg-mist md:aspect-[2/1] lg:aspect-[2.9/1]">
      <Image
        src={PHOTO.src}
        alt="Three generations of a family laughing together on the Dubai waterfront"
        fill
        preload
        sizes="(min-width: 768px) 100vw, 200vw"
        className="object-cover object-top"
      />
      {/* Same crop as the image above: cover, centred, aligned to the top. */}
      <svg
        viewBox={`0 0 ${PHOTO.width} ${PHOTO.height}`}
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-0 size-full"
        aria-hidden
      >
        <defs>
          <mask id="face-frames">
            <rect width="100%" height="100%" fill="#fff" />
            {frames({ fill: "#000" })}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="#0e2f20"
          fillOpacity={0.24}
          mask="url(#face-frames)"
        />
        {frames({
          fill: "none",
          stroke: "#fff",
          strokeWidth: 2.5,
          vectorEffect: "non-scaling-stroke",
        })}

        <rect x={873} y={300} width={62} height={34} rx={10} fill="#fff" />
        <text
          x={904}
          y={324}
          textAnchor="middle"
          fontSize={20}
          fontWeight={500}
          fill="#0e2f20"
        >
          You
        </text>

        {/* Clicking a face is a shortcut; the radio buttons are the real control. */}
        {MEMBERS.flatMap((member) =>
          member.faces.map((face, index) => (
            <rect
              key={`${member.id}-${index}`}
              {...toOffset(face)}
              width={FRAME.width}
              height={FRAME.height}
              fill="transparent"
              className="cursor-pointer"
              onClick={() => onSelect(member.id)}
            />
          )),
        )}
      </svg>
    </div>
  );
}
