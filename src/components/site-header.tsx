import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { GENERAL_QUESTION, VISA_PAGES, whatsappLink } from "@/lib/site";
import { getSiteData } from "@/lib/site-data";

export async function SiteHeader() {
  const { info } = await getSiteData();

  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 md:px-8">
      <Link href="/" className="flex items-center gap-2.5 rounded-lg">
        <Image
          src="/images/logo-mark.webp"
          alt=""
          width={36}
          height={36}
          className="size-9 shrink-0"
        />
        <span className="text-lg font-semibold tracking-tight">
          family<span className="text-palm">visauae</span>.ae
        </span>
      </Link>

      <nav aria-label="Main" className="flex items-center gap-1">
        {[
          ...VISA_PAGES.map(({ label, href }) => [label, href]),
          ["Cost", "/#calculator"],
          ["Renew visa", "/#renew-visa"],
        ].map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="hidden rounded-lg px-4 py-2.5 text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:text-ink md:block"
          >
            {label}
          </Link>
        ))}
        <a
          href={whatsappLink(info.whatsapp, GENERAL_QUESTION)}
          target="_blank"
          rel="noopener noreferrer"
          className="ms-2 flex min-h-11 items-center gap-2 rounded-xl bg-white/75 ps-3.5 pe-4 max-[22.5rem]:pe-3.5 text-[0.9375rem] font-medium transition-[background-color,scale] duration-150 ease-out hover:bg-white active:scale-[0.97]"
        >
          <MessageCircle size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
          <span className="max-[22.5rem]:sr-only">WhatsApp</span>
        </a>
      </nav>
    </header>
  );
}
