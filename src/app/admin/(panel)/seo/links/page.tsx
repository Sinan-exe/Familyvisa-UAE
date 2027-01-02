import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { Empty, Field, inputClass, Panel, Select } from "@/components/admin/ui";
import { addRedirects, deleteRedirect } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { getSeoPages } from "@/lib/admin/seo";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Old links" };

export default async function OldLinks() {
  const { supabase } = await requireStaff("website");
  const [{ data }, pages] = await Promise.all([
    supabase.from("redirects").select("id, from_path, to_path").order("from_path").throwOnError(),
    getSiteData().then((site) => getSeoPages(supabase, site)),
  ]);

  return (
    <div className="space-y-6">
      <Panel
        title="Send old addresses to the right page"
        text="When a page moves, Google and old links still use its old address. Add it here so visitors land on the new page and its ranking carries over."
      >
        <AdminForm action={addRedirects} submit="Add old links" working="Adding…" resetOnSave className="space-y-5">
          <Field label="Old addresses" hint="One on each line. Adding one again changes where it leads.">
            <textarea name="from" required rows={4} placeholder={"https://familyvisauae.ae/old-page\n/another-old-page"} className={inputClass} />
          </Field>
          <Field label="Lead to">
            <Select name="to" options={pages.map(({ path, name }) => ({ id: path, label: name }))} />
          </Field>
        </AdminForm>
      </Panel>

      {data.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {data.map(({ id, from_path, to_path }) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3">
              <div className="min-w-0 flex-1 basis-72">
                <p className="font-medium break-all">{from_path}</p>
                <p className="text-[0.9375rem] break-all text-ink-soft">Leads to {to_path}</p>
                {!pages.some(({ path }) => path === to_path) && (
                  <p className="text-[0.9375rem] font-medium text-danger">That page is no longer on the website. Add this address again with a new one.</p>
                )}
              </div>
              <DeleteButton action={deleteRedirect} id={id} label="Delete" warning="The old address will stop working." />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No old links yet. If you change a published article’s address, the old one is added here for you.</Empty>
      )}
    </div>
  );
}
