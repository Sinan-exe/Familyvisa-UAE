import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { COMPANY, VISA_PAGES } from "@/lib/site";
import { getPosts, getSiteData } from "@/lib/site-data";

const COLUMNS: { title: string; external?: boolean; links: [label: string, href: string][] }[] = [
  {
    title: "Your family visa",
    links: [
      ...VISA_PAGES.map(({ label, href }): [string, string] => [`${label} visa`, href]),
      ["Renew a visa", "/#renew-visa"],
    ],
  },
  {
    title: "Good to know",
    links: [
      ["Plan the dates", "/#plan"],
      ["Estimate the cost", "/#calculator"],
      ["Check your documents", "/#documents"],
      ["Who does what", "/#help"],
      ["Google reviews", "/#reviews"],
      ["What if…", "/#questions"],
    ],
  },
  {
    title: "More from Arab First",
    external: true,
    links: [
      ["Golden Visa", `${COMPANY.url}visa/golden`],
      ["Employment visa", `${COMPANY.url}visa/employment`],
      ["Investor visa", `${COMPANY.url}visa/investor`],
      ["About the company", `${COMPANY.url}company/about`],
    ],
  },
];

export async function SiteFooter() {
  const [{ info }, posts] = await Promise.all([getSiteData(), getPosts()]);
  const phoneHref = `tel:${info.phone.replace(/[^+\d]/g, "")}`;
  const CONTACT = [
    { label: "Call us", href: phoneHref, icon: Phone },
    { label: "Email us", href: `mailto:${info.email}`, icon: Mail },
    { label: "Find our office on Google Maps", href: info.map_url, icon: MapPin, external: true },
  ];

  return (
    <footer className="overflow-hidden bg-ink px-5 pt-16 pb-8 text-white sm:pt-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-x-14 gap-y-14 lg:grid-cols-[1fr_25rem]">
          <nav aria-label="Footer" className="grid grid-cols-2 content-start gap-x-8 gap-y-10 sm:grid-cols-3">
            {COLUMNS.map(({ title, external, links }) => (
              <div key={title}>
                <h2 className="text-[0.9375rem] text-white/65">{title}</h2>
                <ul className="mt-3">
                  {links.map(([label, href]) => (
                    <li key={href}>
                      <FooterLink href={href} external={external}>
                        {label}
                      </FooterLink>
                    </li>
                  ))}
                  {title === "Good to know" && posts.length > 0 && (
                    <li>
                      <FooterLink href="/blogs">Blog</FooterLink>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </nav>

          <div className="grid gap-4">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/7 p-2">
              <div className="planner-sky relative h-40 overflow-hidden rounded-[1.25rem]">
                <Image
                  src="/stickers/skyline.webp"
                  alt=""
                  width={352}
                  height={352}
                  className="sticker absolute right-6 -bottom-5 size-44!"
                />
                <Image
                  src="/stickers/plane.webp"
                  alt=""
                  width={224}
                  height={224}
                  className="sticker absolute top-4 left-8 size-28! rotate-[18deg]"
                />
              </div>
              <div className="p-4 pt-5">
                <p className="text-lg font-semibold tracking-[-0.01em]">Ready when you are</p>
                <p className="mt-1 mb-5 leading-relaxed text-pretty text-white/75">
                  Tell us who’s coming and we’ll tell you what to do first.
                </p>
                <WhatsAppButton message="Hello! I’d like to bring my family to the UAE. What should I do first?">
                  Message us on WhatsApp
                </WhatsAppButton>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-full border border-white/10 bg-white/7 py-2 ps-6 pe-3">
              <a
                href={phoneHref}
                className="rounded-sm font-medium tabular-nums focus-visible:outline-white"
              >
                {info.phone}
              </a>
              <ul className="flex">
                {CONTACT.map(({ label, href, icon: Icon, external }) => (
                  <li key={label}>
                    <a
                      href={href}
                      aria-label={label}
                      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                      className="flex size-11 items-center justify-center rounded-full text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-white"
                    >
                      <Icon size={20} strokeWidth={1.75} absoluteStrokeWidth aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sized by the container, so it always runs edge to edge. */}
        <div aria-hidden className="@container mt-14 sm:mt-20">
          <p className="-ms-[0.008em] text-[17.3cqw] leading-[1.1] font-bold tracking-[-0.05em] whitespace-nowrap select-none">
            family<span className="text-highlight">visauae</span>
          </p>
        </div>

        <div className="mt-8 grid gap-x-14 gap-y-5 border-t border-white/15 pt-6 text-sm leading-relaxed text-white/70 md:grid-cols-[1fr_auto]">
          <div className="max-w-[72ch] text-pretty">
            <p>
              © familyvisauae.ae, the family visa service of {COMPANY.name}.{" "}
              <span className="inline-block">{info.address}.</span>
            </p>
            <p className="mt-2">
              We’re a private company, not a government website. UAE immigration decides every
              application. Fees and rules can change, so we confirm yours before you pay.
            </p>
          </div>
          <ul className="flex gap-6">
            <li>
              <FooterLink href={`${COMPANY.url}privacy-policy`} external>
                Privacy
              </FooterLink>
            </li>
            <li>
              <FooterLink href={`${COMPANY.url}terms-of-service`} external>
                Terms
              </FooterLink>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className="inline-block py-1.5 text-white/90 underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:text-white hover:decoration-white/50 focus-visible:outline-white"
    >
      {children}
    </Link>
  );
}
