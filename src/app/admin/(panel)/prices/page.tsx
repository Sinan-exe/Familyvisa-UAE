import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { PriceFields, type FeeRow } from "@/components/admin/price-fields";
import { PageHeading } from "@/components/admin/ui";
import { savePrices } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Prices" };

export default async function Prices() {
  const { supabase } = await requireStaff("website");
  const { data } = await supabase.from("fees").select("id, label, hint, amount").order("position").throwOnError();

  return (
    <>
      <PageHeading title="Prices" text="Saving updates the calculator and every page straight away. Quotes you already wrote keep their old prices." />
      <AdminForm action={savePrices} submit="Save prices" sticky>
        <PriceFields rows={data as FeeRow[]} />
      </AdminForm>
    </>
  );
}
