import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { LeadFields } from "@/components/admin/lead-parts";
import { PageHeading, Panel } from "@/components/admin/ui";
import { createLead } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add a lead" };

export default async function NewLead() {
  await requireStaff("customers");
  return (
    <div className="max-w-2xl">
      <PageHeading title="Add a lead" text="For people who called, walked in or messaged you." back={{ href: "/admin/leads", label: "Leads" }} />
      <Panel>
        <AdminForm action={createLead} submit="Add lead">
          <LeadFields />
        </AdminForm>
      </Panel>
    </div>
  );
}
