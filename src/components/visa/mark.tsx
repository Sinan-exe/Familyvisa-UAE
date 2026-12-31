import type { ReactNode } from "react";

/** An answer inside the hero sentence, marked the same way as on the homepage. */
export function Mark({ children }: { children: ReactNode }) {
  return <strong className="highlight ps-[0.3em] font-bold whitespace-nowrap text-ink">{children}</strong>;
}
