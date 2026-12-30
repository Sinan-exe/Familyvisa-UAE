import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { site } from "@/lib/site";

export function SiteHeader() {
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
          ["New visa", "#plan"],
          ["Cost", "#calculator"],
          ["Documents", "#documents"],
          ["Renew visa", "#renew-visa"],
        ].map(([label, href]) => (
          <a
            key={href}
            href={href}
            className="hidden rounded-lg px-4 py-2.5 text-[0.9375rem] text-ink-soft transition-colors duration-150 hover:text-ink md:block"
          >
            {label}
          </a>
        ))}
        <a
          href={site.whatsappUrl}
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
