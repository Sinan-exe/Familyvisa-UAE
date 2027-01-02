import { Sidebar } from "@/components/admin/sidebar";
import { requireStaff } from "@/lib/admin/auth";
import { canOpen } from "@/lib/admin/types";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { name, role, supabase } = await requireStaff();
  const newLeads = canOpen(role, "customers")
    ? (await supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new").throwOnError()).count
    : 0;

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <Sidebar name={name} role={role} newLeads={newLeads ?? 0} />
      <main className="min-w-0 flex-1 px-5 pt-8 pb-16 sm:px-8 lg:pt-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
