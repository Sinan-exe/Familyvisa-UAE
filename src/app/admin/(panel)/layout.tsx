import { Sidebar } from "@/components/admin/sidebar";
import { requireStaff } from "@/lib/admin/auth";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { name, supabase } = await requireStaff();
  const { count } = await supabase
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("status", "new")
    .throwOnError();

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <Sidebar name={name} newLeads={count ?? 0} />
      <main className="min-w-0 flex-1 px-5 pt-8 pb-16 sm:px-8 lg:pt-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
