import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminForm } from "@/components/admin/admin-form";
import { FaqEditor } from "@/components/admin/faq-editor";
import { SeoFields } from "@/components/admin/seo-fields";
import { Field, inputClass, PageHeading, Panel, quietButton } from "@/components/admin/ui";
import { savePage } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { formatAed, TOKENS, VISA_PAGES, type PageContent } from "@/lib/site";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditPage({ params }: PageProps<"/admin/pages/[slug]">) {
  const { supabase } = await requireStaff("website");
  const { slug } = await params;
  const path = slug === "home" ? "/" : `/${slug}`;
  const [{ data: page }, site] = await Promise.all([
    supabase.from("pages").select("*").eq("path", path).maybeSingle<PageContent>().throwOnError(),
    getSiteData(),
  ]);
  if (!page) notFound();

  const isHome = path === "/";
  const isVisa = VISA_PAGES.some(({ href }) => href === path);

  return (
    <div className="max-w-3xl">
      <PageHeading title={page.name} back={{ href: "/admin/pages", label: "Pages" }}>
        <a href={path} target="_blank" rel="noopener" className={quietButton}>
          <ExternalLink size={18} aria-hidden />
          Open page
        </a>
      </PageHeading>

      <AdminForm action={savePage} submit="Save page" sticky>
        <input type="hidden" name="path" value={path} />

        <Panel title={isVisa ? "Top of the page, new visa" : "Top of the page"}>
          <div className="space-y-5">
            {!isHome && (
              <Field label="Headline">
                <input name="headline" required maxLength={1000} defaultValue={page.headline ?? ""} className={inputClass} />
              </Field>
            )}
            <Field label={isVisa ? "Small text under the answer" : "Text under the headline"}>
              <textarea name="note" required rows={3} maxLength={1000} defaultValue={page.note ?? ""} className={inputClass} />
            </Field>
          </div>
        </Panel>

        {isVisa && (
          <Panel title="Top of the page, renewal" text="Shown when the visitor chooses renewal.">
            <div className="space-y-5">
              <Field label="Headline">
                <input name="renewal_headline" required maxLength={1000} defaultValue={page.renewal_headline ?? ""} className={inputClass} />
              </Field>
              <Field label="Small text under the answer">
                <textarea name="renewal_note" required rows={3} maxLength={1000} defaultValue={page.renewal_note ?? ""} className={inputClass} />
              </Field>
            </div>
          </Panel>
        )}

        <Panel title="How it looks on Google">
          <SeoFields title={page.seo_title} description={page.seo_description} address={path} site={site} />
        </Panel>

        {(isHome || isVisa) && (
          <Panel title={isVisa ? "Common questions, new visa" : "Common questions"}>
            <FaqEditor name="faqs" faqs={page.faqs} />
          </Panel>
        )}
        {isVisa && (
          <Panel title="Common questions, renewal">
            <FaqEditor name="renewal_faqs" faqs={page.renewal_faqs} />
          </Panel>
        )}

        <Panel
          title="Live figures you can write in"
          text="Type the word with its brackets, and the page shows the current number. It changes by itself when you update Prices or Business info."
        >
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {TOKENS.map(({ token, label, value }) => (
              <div key={token}>
                <dt className="font-medium">{`{${token}}`}</dt>
                <dd className="text-[0.9375rem] text-ink-soft">
                  {label}, now {formatAed(value(site))}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </AdminForm>
    </div>
  );
}
