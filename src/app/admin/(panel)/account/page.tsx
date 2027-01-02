import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { Field, inputClass, PageHeading, Panel } from "@/components/admin/ui";
import { changePassword } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { MIN_PASSWORD, ROLES } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Your account" };

export default async function Account() {
  const { name, email, role } = await requireStaff();
  const access = ROLES.find(({ id }) => id === role);

  return (
    <div className="max-w-xl">
      <PageHeading title="Your account" />
      <div className="space-y-6">
        <Panel>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3">
            <dt className="text-ink-soft">Name</dt>
            <dd className="break-words">{name}</dd>
            <dt className="text-ink-soft">Email</dt>
            <dd className="break-all">{email}</dd>
            <dt className="text-ink-soft">Access</dt>
            <dd>
              {access?.label}
              <span className="block text-[0.9375rem] text-ink-soft">{access?.text}</span>
            </dd>
          </dl>
          {role !== "admin" && (
            <p className="mt-4 text-[0.9375rem] text-ink-soft">Ask an admin if any of this needs to change.</p>
          )}
        </Panel>
        <Panel title="Change your password" text="Your other devices are signed out.">
          <AdminForm action={changePassword} submit="Change password" working="Changing…" resetOnSave>
            <Field label="Current password">
              <input name="current" type="password" required autoComplete="current-password" className={inputClass} />
            </Field>
            <Field label="New password" hint={`At least ${MIN_PASSWORD} characters.`}>
              <input name="password" type="password" required minLength={MIN_PASSWORD} maxLength={72} autoComplete="new-password" className={inputClass} />
            </Field>
          </AdminForm>
        </Panel>
      </div>
    </div>
  );
}
