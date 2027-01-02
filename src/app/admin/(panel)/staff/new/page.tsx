import type { Metadata } from "next";
import { AddStaff } from "@/components/admin/staff-parts";
import { PageHeading } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add a person" };

export default async function NewStaff() {
  await requireStaff("staff");
  return (
    <div className="max-w-xl">
      <PageHeading title="Add a person" back={{ href: "/admin/staff", label: "Staff" }} />
      <AddStaff />
    </div>
  );
}
