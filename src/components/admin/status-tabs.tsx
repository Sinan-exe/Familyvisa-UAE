import Link from "next/link";
import type { Choice } from "@/lib/admin/types";
import { withParams } from "./pager";
import { LinkSpinner } from "./spinner";

export function StatusTabs({ base, options, current, query }: { base: string; options: readonly Choice<string>[]; current?: string; query?: string }) {
  return (
    <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
      {[{ id: undefined, label: "All" }, ...options].map(({ id, label }) => (
        <Link
          key={label}
          href={withParams(base, { status: id, q: query })}
          aria-current={current === id ? "page" : undefined}
          className="relative flex min-h-11 items-center rounded-lg px-3.5 text-[0.9375rem] text-ink-soft transition-[background-color,color] duration-150 hover:bg-mist hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:font-medium aria-[current=page]:text-white"
        >
          {label}
          <LinkSpinner />
        </Link>
      ))}
    </nav>
  );
}
