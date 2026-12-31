import Image from "next/image";
import {
  CalendarCheck,
  Camera,
  Fingerprint,
  FolderOpen,
  IdCard,
  LifeBuoy,
  Plane,
  Stamp,
  type LucideIcon,
} from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { getSiteData } from "@/lib/site-data";

type Job = { label: string; note?: string; icon: LucideIcon; tilt: string };

// The tilts make the notes look put down by hand.
const YOURS: Job[] = [
  { label: "Take photos of your documents", note: "Your phone is enough.", icon: Camera, tilt: "-rotate-1" },
  { label: "Go to the medical test and fingerprints", note: "We book it. Your family just turns up.", icon: Fingerprint, tilt: "rotate-1" },
];

const OURS: Job[] = [
  { label: "Get certificates attested and translated", icon: Stamp, tilt: "rotate-1" },
  { label: "Open a family file with immigration", icon: FolderOpen, tilt: "-rotate-1" },
  { label: "Apply for the entry permit", icon: Plane, tilt: "rotate-[0.6deg]" },
  { label: "Book the medical test and fingerprints", icon: CalendarCheck, tilt: "-rotate-[0.8deg]" },
  { label: "Apply for the Emirates ID and residence visa", icon: IdCard, tilt: "rotate-[0.7deg]" },
  { label: "Chase delays and fix mistakes", icon: LifeBuoy, tilt: "-rotate-1" },
];

export async function WhoDoesWhat() {
  const { fees } = await getSiteData();

  return (
    <section id="help" aria-labelledby="help-title" className="px-5 pt-4 pb-20 sm:pb-28">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2
            id="help-title"
            className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
          >
            Eight jobs. You do two.
          </h2>
          <p className="mx-auto mt-4 max-w-[48ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
            This is everything a family visa takes. We do the paperwork and keep you posted on
            WhatsApp.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-[1fr_2fr] md:gap-5">
          <Pile
            title="You do"
            jobs={YOURS}
            sticker="/stickers/couple.webp"
            className="bg-[#fbe3bd]"
            columns="grid-cols-2 md:grid-cols-1"
          />
          <Pile
            title="We do"
            jobs={OURS}
            sticker="/stickers/passport.webp"
            className="bg-highlight"
            columns="grid-cols-2 lg:grid-cols-3"
          />
        </div>

        <div className="mt-9 flex flex-col items-center gap-4 text-center">
          <WhatsAppButton message="Hello! I’d like you to handle my family visa paperwork. How do we start?">
            Hand us the paperwork
          </WhatsAppButton>
          <p className="max-w-[56ch] text-[0.9375rem] leading-relaxed text-pretty text-ink-soft">
            Our service charge is a fixed AED {fees.service} per application, on top of the visa fees.
            Attestation and translation are quoted separately.
          </p>
        </div>
      </div>
    </section>
  );
}

function Pile({
  title,
  jobs,
  sticker,
  className,
  columns,
}: {
  title: string;
  jobs: Job[];
  sticker: string;
  className: string;
  columns: string;
}) {
  return (
    <div className={`flex flex-col rounded-[1.75rem] p-4 pt-5 sm:rounded-[2.25rem] sm:p-7 ${className}`}>
      <div className="flex items-end justify-between px-1">
        <h3 className="flex items-baseline gap-3 text-2xl font-bold tracking-[-0.02em] whitespace-nowrap">
          {title}
          <span className="text-5xl tracking-[-0.04em] sm:text-6xl">{jobs.length}</span>
        </h3>
        <Image
          src={sticker}
          alt=""
          width={192}
          height={192}
          className="sticker -mt-12 size-22! shrink-0 sm:-mt-14 sm:size-28!"
        />
      </div>
      <ul className={`mt-5 grid flex-1 auto-rows-fr gap-3 sm:gap-4 ${columns}`}>
        {jobs.map(({ label, note, icon: Icon, tilt }) => (
          <li
            key={label}
            className={`note flex min-h-32 flex-col justify-between gap-4 rounded-md bg-white p-3.5 text-[0.9375rem] leading-snug font-medium sm:min-h-40 sm:p-5 sm:text-[1.0625rem] sm:leading-snug ${tilt}`}
          >
            <Icon size={26} strokeWidth={1.75} absoluteStrokeWidth aria-hidden className="text-palm" />
            <div>
              <p className="text-pretty">{label}</p>
              {note && <p className="mt-1 text-sm font-normal text-pretty text-ink-soft">{note}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
