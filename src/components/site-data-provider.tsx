"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteData } from "@/lib/site";

const SiteDataContext = createContext<SiteData | null>(null);

export function SiteDataProvider({ value, children }: { value: SiteData; children: ReactNode }) {
  return <SiteDataContext value={value}>{children}</SiteDataContext>;
}

/** The live prices and business details, for Client Components. */
export function useSiteData() {
  const value = useContext(SiteDataContext);
  if (!value) throw new Error("useSiteData needs a SiteDataProvider around it");
  return value;
}
