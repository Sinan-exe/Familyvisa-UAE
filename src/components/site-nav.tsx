"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, MessageCircle, X } from "lucide-react";
import { VISA_CARDS, type Card } from "@/lib/visa-cards";

const MENUS: { id: string; label: string; cards: Card[] }[] = [
  {
    id: "visas",
    label: "Family visas",
    cards: VISA_CARDS,
  },
  {
    id: "plan",
    label: "Plan and costs",
    cards: [
      {
        title: "Plan the dates",
        text: "Pick an arrival date and see when to start.",
        href: "/#plan",
        sticker: "/stickers/plane.webp",
        tint: "#cdeafa",
      },
      {
        title: "Estimate the cost",
        text: "See every fee for your family, line by line.",
        href: "/#calculator",
        sticker: "/stickers/money.webp",
        tint: "#d5ecd9",
      },
      {
        title: "Check your documents",
        text: "Find out which papers you need.",
        href: "/#documents",
        sticker: "/stickers/passport.webp",
        tint: "#fbe6cb",
      },
    ],
  },
];

const LINKS = [
  { label: "Renew a visa", href: "/#renew-visa" },
  { label: "Blog", href: "/blogs" },
];

const GLASS =
  "border border-white/70 bg-white/80 shadow-(--shadow-panel) backdrop-blur-xl backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:bg-white";
const BAR_LINK =
  "flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[0.9375rem] font-medium transition-colors duration-150 hover:bg-ink/6 aria-expanded:bg-ink/6 aria-[current=page]:bg-highlight";

/** Closed panels stay in the page, so search engines can follow their links. */
const panelState = (open: boolean) =>
  `transition-[opacity,translate,visibility] ease-out motion-reduce:translate-y-0 ${
    open ? "opacity-100 duration-200" : "invisible -translate-y-2 opacity-0 duration-150"
  }`;

export function SiteNav({ whatsapp }: { whatsapp: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const header = useRef<HTMLElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const current = (href: string) => (pathname === href ? "page" : undefined);

  function show(id: string | null) {
    clearTimeout(closing.current);
    setOpen(id);
  }

  // Only a mouse can hover. Touch and keyboard use the buttons.
  const onHover = (id: string | null) => (event: PointerEvent) => {
    if (event.pointerType === "mouse") show(id);
  };

  useEffect(() => () => clearTimeout(closing.current), []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: globalThis.PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      header.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
      setOpen(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header
      ref={header}
      className="site-bar pointer-events-none sticky top-0 z-40 px-3 pt-3 sm:px-5"
      onBlur={({ relatedTarget }) => {
        if (relatedTarget && !header.current?.contains(relatedTarget)) show(null);
      }}
    >
      <div
        className="pointer-events-auto relative mx-auto max-w-6xl"
        onPointerEnter={() => clearTimeout(closing.current)}
        onPointerLeave={({ pointerType }) => {
          if (pointerType === "mouse" && open !== "mobile") {
            closing.current = setTimeout(() => setOpen(null), 180);
          }
        }}
        onClick={({ target }) => {
          if ((target as Element).closest("a")) show(null);
        }}
      >
        <div className={`flex items-center justify-between gap-2 rounded-full p-2 ps-4 ${GLASS}`}>
          <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-full lg:flex-1">
            <Image
              src="/images/logo-mark.webp"
              alt=""
              width={36}
              height={36}
              className="size-8 shrink-0 sm:size-9"
            />
            <span className="text-lg font-semibold tracking-tight">
              family<span className="text-palm">visauae</span>.ae
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {MENUS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-expanded={open === id}
                aria-controls={`menu-${id}`}
                onPointerEnter={onHover(id)}
                // A mouse has already opened it by hovering, so a click must not close it again.
                onClick={({ nativeEvent }) => {
                  const byMouse = (nativeEvent as globalThis.PointerEvent).pointerType === "mouse";
                  show(open === id && !byMouse ? null : id);
                }}
                className={`${BAR_LINK} cursor-pointer pe-3`}
              >
                {label}
                <ChevronDown
                  size={16}
                  strokeWidth={2}
                  absoluteStrokeWidth
                  aria-hidden
                  className={`transition-transform duration-200 ease-out ${open === id ? "rotate-180" : ""}`}
                />
              </button>
            ))}
            {LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                aria-current={current(href)}
                onPointerEnter={onHover(null)}
                className={BAR_LINK}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 lg:flex-1 lg:justify-end">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-palm text-[0.9375rem] font-medium text-white transition-[background-color,scale] duration-150 ease-out hover:bg-palm-deep active:scale-[0.97] sm:ps-4 sm:pe-5"
            >
              <MessageCircle size={18} strokeWidth={2} absoluteStrokeWidth aria-hidden />
              <span className="max-sm:sr-only">WhatsApp</span>
            </a>
            <button
              type="button"
              aria-expanded={open === "mobile"}
              aria-controls="menu-mobile"
              aria-label="Menu"
              onClick={() => show(open === "mobile" ? null : "mobile")}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-ink/6 lg:hidden"
            >
              {open === "mobile" ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
            </button>
          </div>
        </div>

        {MENUS.map(({ id, label, cards }) => (
          // The padding joins the panel to the bar, so the mouse can cross without closing it.
          <div
            key={id}
            id={`menu-${id}`}
            className={`absolute inset-x-0 top-full hidden pt-2 lg:block ${panelState(open === id)}`}
          >
            <ul aria-label={label} className={`grid grid-cols-3 gap-2 rounded-[2rem] p-2 ${GLASS}`}>
              {cards.map(({ title, text, href, sticker, tint }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current(href)}
                    className="group block h-full rounded-3xl bg-white p-2 transition-colors duration-150 hover:bg-mist aria-[current=page]:bg-highlight"
                  >
                    <span
                      className="flex h-32 items-center justify-center overflow-hidden rounded-[1.125rem]"
                      style={{ background: tint }}
                    >
                      <Image
                        src={sticker}
                        alt=""
                        width={224}
                        height={224}
                        className="sticker size-28! transition-transform duration-300 ease-out group-hover:scale-108 motion-reduce:transform-none"
                      />
                    </span>
                    <span className="block px-3 pt-4 pb-3">
                      <span className="block text-[1.0625rem] font-semibold tracking-[-0.01em]">{title}</span>
                      <span className="mt-1 block text-[0.9375rem] leading-normal text-pretty text-ink-soft">
                        {text}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <nav
          id="menu-mobile"
          aria-label="Mobile"
          className={`absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-[1.75rem] p-2 lg:hidden ${GLASS} ${panelState(open === "mobile")}`}
        >
          {MENUS.map(({ id, label, cards }) => (
            <div key={id} className="mb-2 rounded-[1.25rem] bg-white p-2">
              <h2 className="px-2 pt-2 pb-1 text-[0.9375rem] text-ink-soft">{label}</h2>
              <ul>
                {cards.map(({ title, href, sticker, tint }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={current(href)}
                      className="flex min-h-14 items-center gap-3 rounded-2xl p-1.5 font-medium transition-colors duration-150 hover:bg-mist aria-[current=page]:bg-highlight"
                    >
                      <span className="size-11 shrink-0 rounded-xl p-1" style={{ background: tint }}>
                        <Image src={sticker} alt="" width={96} height={96} className="sticker" />
                      </span>
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <ul className="flex gap-2">
            {LINKS.map(({ label, href }) => (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={current(href)}
                  className="flex min-h-12 items-center justify-center rounded-[1.25rem] bg-white px-4 font-medium transition-colors duration-150 hover:bg-mist aria-[current=page]:bg-highlight"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
