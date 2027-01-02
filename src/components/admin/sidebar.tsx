"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Building2,
  ExternalLink,
  FileText,
  Home,
  LogOut,
  Menu,
  Newspaper,
  Receipt,
  Search,
  Tag,
  UserCog,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOut } from "@/lib/admin/actions";
import { canOpen, type Area, type Role } from "@/lib/admin/types";
import { LinkIcon, Spinner } from "./spinner";

const GROUPS: { title: string; area: Area; links: { href: string; label: string; icon: LucideIcon }[] }[] = [
  {
    title: "Customers",
    area: "customers",
    links: [
      { href: "/admin", label: "Today", icon: Home },
      { href: "/admin/leads", label: "Leads", icon: Users },
      { href: "/admin/quotes", label: "Quotes", icon: Receipt },
    ],
  },
  {
    title: "Website",
    area: "website",
    links: [
      { href: "/admin/prices", label: "Prices", icon: Tag },
      { href: "/admin/business", label: "Business info", icon: Building2 },
      { href: "/admin/pages", label: "Pages", icon: FileText },
      { href: "/admin/blog", label: "Blog", icon: Newspaper },
      { href: "/admin/seo", label: "SEO", icon: Search },
    ],
  },
  { title: "Team", area: "staff", links: [{ href: "/admin/staff", label: "Staff", icon: UserCog }] },
];

const row = "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-[0.9375rem] transition-[background-color,color] duration-150";

function SignOutButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`${row} text-white/85 hover:bg-white/10 hover:text-white`}>
      {pending ? <Spinner /> : <LogOut size={18} aria-hidden />}
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function Sidebar({ name, role, newLeads }: { name: string; role: Role; newLeads: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto print:hidden">
      <div className="flex items-center justify-between px-5 py-3 lg:px-6 lg:pt-6 lg:pb-4">
        <Link href="/admin" className="flex min-h-11 items-center gap-2.5 rounded-lg font-semibold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white">
            <Image src="/images/logo-mark.webp" alt="" width={28} height={28} className="size-7" />
          </span>
          familyvisauae
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-menu"
          onClick={() => setOpen(!open)}
          className="-me-2.5 flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-white/10 lg:hidden"
        >
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          <span className="sr-only">Menu</span>
        </button>
      </div>

      <div id="admin-menu" className={`${open ? "flex" : "hidden"} flex-1 flex-col px-3 pb-4 lg:flex`}>
        <nav aria-label="Admin">
          {GROUPS.filter(({ area }) => canOpen(role, area)).map(({ title, links }) => (
            <div key={title} className="mt-3 first:mt-0 lg:mt-6 lg:first:mt-2">
              <p className="px-3 pb-1.5 text-sm text-white/65">{title}</p>
              <ul className="space-y-0.5">
                {links.map(({ href, label, icon }) => {
                  const current = href === "/admin" ? pathname === href : pathname.startsWith(href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={current ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={`${row} ${current ? "bg-highlight font-medium text-ink" : "text-white/85 hover:bg-white/10 hover:text-white"}`}
                      >
                        <LinkIcon icon={icon} />
                        {label}
                        {href === "/admin/leads" && newLeads > 0 && (
                          <span className={`ms-auto rounded-full px-2 text-sm font-medium tabular-nums ${current ? "bg-ink text-white" : "bg-highlight text-ink"}`}>
                            {newLeads}
                            <span className="sr-only"> new</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-4 border-t border-white/15 pt-3 lg:mt-auto">
          <Link
            href="/admin/account"
            aria-current={pathname === "/admin/account" ? "page" : undefined}
            onClick={() => setOpen(false)}
            className={`${row} ${pathname === "/admin/account" ? "bg-highlight font-medium text-ink" : "text-white/85 hover:bg-white/10 hover:text-white"}`}
          >
            <LinkIcon icon={UserRound} />
            <span className="truncate">{name}</span>
            <span className="sr-only">, your account</span>
          </Link>
          <a href="/" target="_blank" rel="noopener" className={`${row} text-white/85 hover:bg-white/10 hover:text-white`}>
            <ExternalLink size={18} aria-hidden />
            Open website
          </a>
          <form action={signOut}>
            <SignOutButton />
          </form>
        </div>
      </div>
    </div>
  );
}
