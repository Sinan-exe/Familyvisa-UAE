import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canOpen, type Area, type Role } from "./types";

/** The signed-in staff member, or null. */
export const getStaff = cache(async () => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) return null;

  const { data } = await supabase
    .from("staff")
    .select("name, role")
    .eq("user_id", userId)
    .maybeSingle<{ name: string; role: Role }>()
    .throwOnError();
  return data && { ...data, id: userId, email: claims.claims.email ?? "", supabase };
});

/** The first page each person sees. */
export const homeFor = (role: Role) => (canOpen(role, "customers") ? "/admin" : "/admin/pages");

/**
 * Call this first in every admin page and action, with the area it belongs to.
 * The database checks again on every query.
 */
export async function requireStaff(area?: Area) {
  const staff = (await getStaff()) ?? redirect("/admin/login");
  if (area && !canOpen(staff.role, area)) redirect(homeFor(staff.role));
  return staff;
}
