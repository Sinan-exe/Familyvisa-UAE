import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The signed-in staff member, or null. */
export const getStaff = cache(async () => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) return null;

  const { data } = await supabase
    .from("staff")
    .select("name")
    .eq("user_id", userId)
    .maybeSingle<{ name: string }>()
    .throwOnError();
  return data && { name: data.name, supabase };
});

/** Call this first in every admin page and action. The database checks again on every query. */
export async function requireStaff() {
  return (await getStaff()) ?? redirect("/admin/login");
}
