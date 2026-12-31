"use client";

import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { useSiteData } from "@/components/site-data-provider";
import { whatsappLink } from "@/lib/site";

export function WhatsAppButton({ message, children }: { message: string; children: ReactNode }) {
  const { info } = useSiteData();
  return (
    <a
      href={whatsappLink(info.whatsapp, message)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-palm ps-5 pe-6 font-medium text-white transition-[background-color,scale] duration-150 ease-out hover:bg-palm-deep active:scale-[0.97]"
    >
      <MessageCircle size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden className="shrink-0" />
      {children}
    </a>
  );
}
