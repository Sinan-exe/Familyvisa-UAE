// Creates and removes staff logins. It runs on Supabase because that needs the project's
// secret key, which the website never has. Only admins on the staff list can use it.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  keys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const ROLES = ["admin", "sales", "editor"];
const GONE = "This person was already removed. Go back to the staff list.";

/** Something the admin can fix. The message is shown to them. */
class Problem extends Error {}

function password(value: unknown) {
  if (typeof value !== "string" || value.length < 10) throw new Problem("Use a password of 10 characters or more.");
  if (new TextEncoder().encode(value).length > 72) throw new Problem("Use a password of 72 characters or fewer.");
  return value;
}

async function add(body: Record<string, unknown>) {
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const role = String(body.role ?? "");
  if (!name || name.length > 100) throw new Problem("Enter a name of up to 100 characters.");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Problem("Enter a full email address.");
  if (!ROLES.includes(role)) throw new Problem("Choose what they can open.");

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: password(body.password),
    email_confirm: true,
  });
  if (error?.code === "email_exists") throw new Problem("Someone already signs in with this email.");
  if (error?.code === "weak_password") throw new Problem("That password is too easy to guess. Use a longer one.");
  if (error?.code === "validation_failed" || error?.code === "email_address_invalid") {
    throw new Problem("Enter a full email address.");
  }
  if (error) throw error;

  const { error: listError } = await supabase.from("staff").insert({ user_id: data.user.id, name, email, role });
  if (listError) {
    await supabase.auth.admin.deleteUser(data.user.id);
    throw listError;
  }
}

/** Only logins on the staff list can be touched, and never your own. */
async function colleague(id: unknown, adminId: string) {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) throw new Problem(GONE);
  if (id === adminId) throw new Problem("You can’t do this to your own account.");
  const { data, error } = await supabase.from("staff").select("user_id").eq("user_id", id).maybeSingle();
  if (error) throw error;
  if (!data) throw new Problem(GONE);
  return id;
}

async function setPassword(body: Record<string, unknown>, adminId: string) {
  const next = password(body.password);
  const { error } = await supabase.auth.admin.updateUserById(await colleague(body.id, adminId), { password: next });
  if (error?.code === "weak_password") throw new Problem("That password is too easy to guess. Use a longer one.");
  if (error) throw error;
}

async function remove(body: Record<string, unknown>, adminId: string) {
  // Their staff row is deleted with the login, so access ends at once.
  const { error } = await supabase.auth.admin.deleteUser(await colleague(body.id, adminId));
  if (error) throw error;
}

Deno.serve(async (request) => {
  try {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /i, "") ?? "";
    const { data: caller } = await supabase.auth.getUser(token);
    if (!caller.user) return Response.json({ error: "Sign in again." }, { status: 401 });
    const { data: me, error } = await supabase.from("staff").select("role").eq("user_id", caller.user.id).maybeSingle();
    if (error) throw error;
    if (me?.role !== "admin") return Response.json({ error: "Only admins can manage staff." }, { status: 403 });

    const body = await request.json();
    if (body.action === "add") await add(body);
    else if (body.action === "password") await setPassword(body, caller.user.id);
    else if (body.action === "remove") await remove(body, caller.user.id);
    else return Response.json({ error: "Unknown action." }, { status: 400 });
    return Response.json({});
  } catch (error) {
    if (error instanceof Problem) return Response.json({ error: error.message });
    console.error(error);
    return Response.json({ error: "Something went wrong." }, { status: 500 });
  }
});
