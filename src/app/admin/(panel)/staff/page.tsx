import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading, primaryButton } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { labelOf, ROLES, type StaffMember } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Staff" };

export default async function Staff() {
  const { supabase, id } = await requireStaff("staff");
  const { data } = await supabase.from("staff").select("user_id, name, email, role").order("name").throwOnError();
  const people = data as StaffMember[];

  return (
    <div className="max-w-3xl">
      <PageHeading title="Staff" text="Everyone who can sign in to this panel, and what each person can open.">
        <Link href="/admin/staff/new" className={primaryButton}>Add a person</Link>
      </PageHeading>

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {people.map((person) => (
          <li key={person.user_id}>
            <Link
              href={person.user_id === id ? "/admin/account" : `/admin/staff/${person.user_id}`}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 transition-[background-color] duration-150 -outline-offset-2 hover:bg-mist"
            >
              <span className="min-w-0 flex-1 basis-60">
                <span className="block truncate font-semibold">
                  {person.name}
                  {person.user_id === id && <span className="font-normal text-ink-soft"> (you)</span>}
                </span>
                <span className="block truncate text-[0.9375rem] text-ink-soft">{person.email}</span>
              </span>
              <span className="text-[0.9375rem]">{labelOf(ROLES, person.role)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
