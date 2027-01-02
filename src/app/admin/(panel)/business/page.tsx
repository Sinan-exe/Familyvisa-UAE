import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { Field, inputClass, PageHeading, Panel } from "@/components/admin/ui";
import { saveSettings } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Business info" };

type Setting = { id: string; section: string; label: string; hint: string | null; kind: "text" | "number"; value: string };

export default async function BusinessInfo() {
  const { supabase } = await requireStaff("website");
  const { data } = await supabase.from("settings").select("*").order("position").throwOnError();
  const settings = data as Setting[];
  const sections = [...new Set(settings.map(({ section }) => section))];

  return (
    <div className="max-w-3xl">
      <PageHeading title="Business info" text="Contact details, salary rules and your Google rating, used everywhere on the website." />
      <AdminForm action={saveSettings} sticky>
        {sections.map((section) => (
          <Panel key={section} title={section}>
            <div className="grid gap-5 sm:grid-cols-2">
              {settings
                .filter((setting) => setting.section === section)
                .map(({ id, label, hint, kind, value }) => (
                  <Field key={id} label={label} hint={hint} className={value.length > 40 ? "sm:col-span-2" : ""}>
                    <input
                      name={id}
                      required
                      maxLength={500}
                      autoComplete="off"
                      inputMode={kind === "number" ? "decimal" : undefined}
                      defaultValue={value}
                      className={inputClass}
                    />
                  </Field>
                ))}
            </div>
          </Panel>
        ))}
      </AdminForm>
    </div>
  );
}
