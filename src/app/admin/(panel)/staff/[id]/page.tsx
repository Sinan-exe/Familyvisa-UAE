import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { StaffFields, StaffPassword } from "@/components/admin/staff-parts";
import { PageHeading, Panel } from "@/components/admin/ui";
import { removeStaff, updateStaff } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import type { StaffMember } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Staff member" };

export default async function StaffPage({ params }: PageProps<"/admin/staff/[id]">) {
  const { supabase, id: me } = await requireStaff("staff");
  const { id } = await params;
  if (id === me) redirect("/admin/account");
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) notFound();

  const { data: person } = await supabase
    .from("staff")
    .select("user_id, name, email, role")
    .eq("user_id", id)
    .maybeSingle<StaffMember>()
    .throwOnError();
  if (!person) notFound();

  return (
    <div className="max-w-xl">
      <PageHeading title={person.name} text={person.email} back={{ href: "/admin/staff", label: "Staff" }} />
      <div className="space-y-6">
        <Panel>
          <AdminForm action={updateStaff}>
            <input type="hidden" name="id" value={id} />
            <StaffFields person={person} />
          </AdminForm>
        </Panel>
        <StaffPassword person={person} />
        <DeleteButton
          action={removeStaff}
          id={id}
          label="Remove from staff"
          working="Removing…"
          warning="They can’t sign in any more. Everything they wrote stays."
        />
      </div>
    </div>
  );
}
