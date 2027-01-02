import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { Field, inputClass, Panel } from "@/components/admin/ui";
import { saveSeoSettings } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { SITE_URL } from "@/lib/site";
import { getSeoSettings } from "@/lib/site-data";

export const metadata: Metadata = { title: "Google setup" };

const TOOLS = [
  ["Google Search Console", "https://search.google.com/search-console", "What people searched for, and any problems Google found."],
  ["Google Analytics", "https://analytics.google.com", "How many people visit, and which pages they read."],
  ["Google Business Profile", "https://business.google.com", "Your place on Google Maps, and your reviews."],
  ["PageSpeed Insights", `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(SITE_URL)}`, "How fast the website loads on phones."],
  ["Rich results test", `https://search.google.com/test/rich-results?url=${encodeURIComponent(SITE_URL)}`, "How Google reads a page."],
];

export default async function GoogleSetup() {
  await requireStaff("website");
  const settings = await getSeoSettings();

  return (
    <div className="space-y-6">
      <Panel title="Connect your accounts" text="Leave a box empty if you don’t use it.">
        <AdminForm action={saveSeoSettings}>
          <Field
            label="Search Console code"
            hint="In Search Console, add the website as a “URL prefix”, choose “HTML tag”, and paste the whole tag here. Save, then press Verify in Search Console."
          >
            <input key={settings.google_verification} name="google_verification" maxLength={300} autoComplete="off" defaultValue={settings.google_verification} className={inputClass} />
          </Field>
          <Field
            label="Google Analytics ID"
            hint="It starts with G-. Analytics stores cookies in visitors’ browsers, so mention it in your privacy policy."
          >
            <input key={settings.analytics_id} name="analytics_id" maxLength={30} autoComplete="off" placeholder="G-" defaultValue={settings.analytics_id} className={inputClass} />
          </Field>
          <Field label="Bing code" hint="From Bing Webmaster Tools. Paste the whole meta tag.">
            <input key={settings.bing_verification} name="bing_verification" maxLength={300} autoComplete="off" defaultValue={settings.bing_verification} className={inputClass} />
          </Field>
        </AdminForm>
      </Panel>

      <Panel title="Your sitemap" text="A list of every page, for Google. It updates by itself when you publish an article.">
        <a href="/sitemap.xml" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-medium break-all text-palm underline underline-offset-4">
          {SITE_URL}/sitemap.xml
        </a>
      </Panel>

      <Panel title="Google’s free tools" text="These work once the website is online.">
        <ul className="divide-y divide-line">
          {TOOLS.map(([label, href, text]) => (
            <li key={href} className="py-3 first:pt-0 last:pb-0">
              <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-palm underline underline-offset-4">
                {label}
              </a>
              <p className="text-[0.9375rem] text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
