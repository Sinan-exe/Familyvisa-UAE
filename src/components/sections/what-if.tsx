import { FaqSection } from "@/components/faq-section";
import type { Faq } from "@/lib/site";

/** Common worries, edited in the admin panel. */
export function WhatIf({ cases }: { cases: Faq[] }) {
  if (cases.length === 0) return null;
  return <FaqSection id="questions" title="What if…" items={cases} />;
}
