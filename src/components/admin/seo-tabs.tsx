"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkSpinner } from "./spinner";

const TABS = [
  ["Page check", "/admin/seo"],
  ["Keywords", "/admin/seo/keywords"],
  ["Tasks", "/admin/seo/tasks"],
  ["Old links", "/admin/seo/links"],
  ["Google setup", "/admin/seo/google"],
];

export function SeoTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="SEO" className="mb-8 flex flex-wrap gap-1">
      {TABS.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="relative flex min-h-11 items-center rounded-lg px-3.5 text-[0.9375rem] text-ink-soft transition-[background-color,color] duration-150 hover:bg-mist hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:font-medium aria-[current=page]:text-white"
        >
          {label}
          <LinkSpinner />
        </Link>
      ))}
    </nav>
  );
}
