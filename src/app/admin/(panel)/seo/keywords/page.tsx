import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { Empty, Field, inputClass, Panel, Select } from "@/components/admin/ui";
import { addKeyword, deleteKeyword, savePositions } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { describeChange, getSeoPages } from "@/lib/admin/seo";
import type { Keyword } from "@/lib/admin/types";
import { dubaiDate, formatDate } from "@/lib/dates";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Keywords" };

const TONES = { up: "text-palm-deep", down: "text-danger", same: "text-ink-soft" };
const place = (position: number | null) => (position === null ? "Not in the top 100" : `Number ${position}`);

export default async function Keywords() {
  const { supabase } = await requireStaff("website");
  const [{ data }, pages] = await Promise.all([
    supabase
      .from("keywords")
      .select("id, phrase, path, keyword_ranks(checked_on, position)")
      .order("phrase")
      .order("checked_on", { referencedTable: "keyword_ranks", ascending: false })
      .limit(24, { referencedTable: "keyword_ranks" })
      .throwOnError(),
    getSiteData().then((site) => getSeoPages(supabase, site)),
  ]);
  const keywords = data as Keyword[];
  const today = dubaiDate();

  return (
    <div className="space-y-6">
      {keywords.length > 0 ? (
        <Panel
          title="Your positions on Google"
          text="Once a week, search for each keyword in a private browser window and count down to your website, skipping the ads. Enter 0 if it isn’t in the first 100."
        >
          <AdminForm action={savePositions} submit="Save positions" resetOnSave>
            <Field label="Checked on" className="max-w-52">
              <input type="date" name="checked_on" required max={today} defaultValue={today} className={inputClass} />
            </Field>
            <ul className="divide-y divide-line border-y border-line">
              {keywords.map(({ id, phrase, path, keyword_ranks }) => {
                const [latest] = keyword_ranks;
                const change = describeChange(keyword_ranks);
                return (
                  <li key={id} className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-pretty">{phrase}</h3>
                        <p className="text-sm break-all text-ink-soft">{path}</p>
                        <p className="mt-1.5 flex flex-wrap gap-x-3 text-[0.9375rem]">
                          <span>{latest ? place(latest.position) : "Not checked yet"}</span>
                          {change && <span className={`font-medium ${TONES[change.tone]}`}>{change.text}</span>}
                        </p>
                      </div>
                      <input
                        name={`position-${id}`}
                        inputMode="numeric"
                        maxLength={3}
                        autoComplete="off"
                        aria-label={`Position for ${phrase}`}
                        placeholder="Position"
                        className={`${inputClass} w-28! shrink-0`}
                      />
                    </div>
                    <div className="mt-1 flex flex-wrap items-start gap-x-5">
                      <a
                        href={`https://www.google.ae/search?q=${encodeURIComponent(phrase)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center text-[0.9375rem] font-medium text-palm underline underline-offset-4"
                      >
                        Search on Google
                      </a>
                      <details className="group min-w-0 open:basis-full">
                        <summary className="flex min-h-11 cursor-pointer items-center text-[0.9375rem] font-medium text-ink-soft underline underline-offset-4 hover:text-ink">
                          History
                        </summary>
                        {keyword_ranks.length > 0 && (
                          <ul className="mb-2 max-w-sm text-[0.9375rem] tabular-nums">
                            {keyword_ranks.map(({ checked_on, position }) => (
                              <li key={checked_on} className="flex justify-between gap-4 border-b border-line py-2">
                                <span className="text-ink-soft">{formatDate(checked_on)}</span>
                                {place(position)}
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="-ms-3">
                          <DeleteButton action={deleteKeyword} id={id} label="Delete keyword" warning="This deletes its history too." />
                        </div>
                      </details>
                    </div>
                  </li>
                );
              })}
            </ul>
          </AdminForm>
        </Panel>
      ) : (
        <Empty>Add the words people type into Google when they need you, then note where your website appears each week.</Empty>
      )}

      <Panel title="Track a keyword" text="Pick the one page you want Google to show for it. The page check then tells you if words are missing.">
        <AdminForm action={addKeyword} submit="Add keyword" working="Adding…" resetOnSave className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Keyword">
              <input name="phrase" required maxLength={100} autoComplete="off" placeholder="parents visa dubai salary" className={inputClass} />
            </Field>
            <Field label="Page">
              <Select name="path" options={pages.map(({ path, name }) => ({ id: path, label: name }))} />
            </Field>
          </div>
        </AdminForm>
      </Panel>
    </div>
  );
}
