"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { MEMBERS } from "@/components/sections/hero-data";
import { dubaiDate } from "@/lib/dates";
import { cleanPath, TOKENS, type Faq } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { homeFor, requireStaff } from "./auth";
import {
  choice,
  date,
  FormError,
  json,
  optional,
  phoneNumber,
  recordId,
  required,
  text,
  type ActionResult,
} from "./form";
import { LEAD_SOURCES, LEAD_STATUSES, MIN_PASSWORD, QUOTE_STATUSES, ROLES, TASK_KINDS, type Area, type QuoteItem } from "./types";

type Staff = Awaited<ReturnType<typeof requireStaff>>;

/** Checks the person may use this area, then turns anything that goes wrong into a message. */
async function asStaff(
  area: Area | undefined,
  work: (staff: Staff) => Promise<ActionResult>,
): Promise<ActionResult> {
  try {
    return await work(await requireStaff(area));
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof FormError) return { error: error.message };
    console.error("Admin action failed:", error);
    return { error: "That didn’t save. Check your connection and try again." };
  }
}

/** An update that matches no row isn’t an error to the database, but it is to the person. */
function mustExist(rows: unknown[] | null) {
  if (!rows?.length) throw new FormError("This was deleted, so there is nothing to save. Go back and reload.");
}

const refreshSite = () => revalidatePath("/", "layout");

// Signing in

export async function signIn(form: FormData): Promise<ActionResult> {
  const email = text(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") return { error: "That email and password don’t match." };
    if (error.code === "email_not_confirmed") return { error: "This email hasn’t been confirmed yet." };
    if (error.status === 429) return { error: "Too many tries. Wait a few minutes and try again." };
    console.error("Sign in failed:", error);
    return { error: "Signing in isn’t working right now. Try again in a minute." };
  }

  const { data: staff, error: staffError } = await supabase
    .from("staff")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (staffError || !staff) {
    await supabase.auth.signOut({ scope: "local" });
    return staffError
      ? { error: "Signing in isn’t working right now. Try again in a minute." }
      : { error: "This account isn’t on the staff list, so it can’t open the admin panel." };
  }
  redirect(homeFor(staff.role));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

/** Changes your own password. Other devices are signed out. */
export async function changePassword(form: FormData) {
  return asStaff(undefined, async ({ supabase, email }) => {
    const current = form.get("current");
    const password = form.get("password");
    if (typeof current !== "string" || !current) throw new FormError("Enter your current password.");
    if (typeof password !== "string" || password.length < MIN_PASSWORD) {
      throw new FormError(`Use a password of ${MIN_PASSWORD} characters or more.`);
    }
    if (password === current) throw new FormError("The new password is the same as the current one.");

    const check = await supabase.auth.signInWithPassword({ email, password: current });
    if (check.error?.code === "invalid_credentials") throw new FormError("Your current password isn’t right.");
    if (check.error?.status === 429) throw new FormError("Too many tries. Wait a few minutes and try again.");
    if (check.error) throw check.error;

    const { error } = await supabase.auth.updateUser({ password });
    if (error?.code === "weak_password") throw new FormError("That password is too easy to guess. Use a longer one.");
    if (error?.code === "validation_failed") throw new FormError("Use a password of 72 characters or fewer.");
    if (error) throw error;
    return { ok: "Password changed" };
  });
}

// Staff

/** Logins are managed by the Edge Function in supabase/functions/staff, which has the secret key. */
async function staffLogin(supabase: Staff["supabase"], body: Record<string, FormDataEntryValue | null>) {
  const { data, error } = await supabase.functions.invoke<ActionResult>("staff", { body });
  if (error) throw error;
  if (data?.error) throw new FormError(data.error);
  revalidatePath("/admin/staff", "layout");
}

export async function addStaff(form: FormData) {
  return asStaff("staff", async ({ supabase }) => {
    await staffLogin(supabase, {
      action: "add",
      name: required(form, "name", "Name", 100),
      email: required(form, "email", "Email", 254),
      role: choice(form, "role", ROLES),
      password: form.get("password"),
    });
    return { ok: "Added" };
  });
}

export async function updateStaff(form: FormData) {
  return asStaff("staff", async ({ supabase }) => {
    const { data } = await supabase
      .from("staff")
      .update({ name: required(form, "name", "Name", 100), role: choice(form, "role", ROLES) })
      .eq("user_id", text(form, "id"))
      .select("user_id")
      .throwOnError();
    mustExist(data);
    revalidatePath("/admin/staff", "layout");
    return { ok: "Saved" };
  });
}

export async function setStaffPassword(form: FormData) {
  return asStaff("staff", async ({ supabase }) => {
    await staffLogin(supabase, { action: "password", id: text(form, "id"), password: form.get("password") });
    return { ok: "Password changed" };
  });
}

export async function removeStaff(form: FormData) {
  return asStaff("staff", async ({ supabase }) => {
    await staffLogin(supabase, { action: "remove", id: text(form, "id") });
    redirect("/admin/staff");
  });
}

// Leads

function leadFields(form: FormData) {
  const name = required(form, "name", "Name", 100);
  const phone = phoneNumber(form, "phone");
  if (!phone) throw new FormError("Enter a phone number.");
  const chosen = form.getAll("bringing");
  const bringing = MEMBERS.map(({ id }) => id).filter((id) => chosen.includes(id));
  if (bringing.length === 0) throw new FormError("Choose who the visa is for.");
  return {
    name,
    phone,
    bringing,
    kind: text(form, "kind") === "renewal" ? "renewal" : "new",
    message: optional(form, "message", "What they asked", 1000),
    status: choice(form, "status", LEAD_STATUSES),
    source: choice(form, "source", LEAD_SOURCES),
    follow_up_on: date(form, "follow_up_on", "Follow up on"),
  };
}

export async function createLead(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    const { data } = await supabase.from("enquiries").insert(leadFields(form)).select("id").single().throwOnError();
    revalidatePath("/admin", "layout");
    redirect(`/admin/leads/${data.id}`);
  });
}

export async function updateLead(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    const { data } = await supabase
      .from("enquiries")
      .update(leadFields(form))
      .eq("id", recordId(form))
      .select("id")
      .throwOnError();
    mustExist(data);
    revalidatePath("/admin", "layout");
    return { ok: "Lead saved" };
  });
}

export async function deleteLead(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    await supabase.from("enquiries").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin", "layout");
    redirect("/admin/leads");
  });
}

export async function addNote(form: FormData) {
  return asStaff("customers", async ({ supabase, name }) => {
    await supabase
      .from("lead_notes")
      .insert({ enquiry_id: recordId(form), body: required(form, "body", "Note", 4000), author: name })
      .throwOnError();
    revalidatePath("/admin", "layout");
    return { ok: "Note added" };
  });
}

export async function deleteNote(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    await supabase.from("lead_notes").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin", "layout");
    return { ok: "Note deleted" };
  });
}

// Quotes

function quoteItems(form: FormData): QuoteItem[] {
  const rows = json(form, "items");
  if (!Array.isArray(rows)) throw new FormError("Reload the page and try again.");
  const items = rows.map((row) => {
    const label = String(row?.label ?? "").trim();
    // An empty price arrives as null, which must not count as free.
    const each = typeof row?.each === "number" ? row.each : NaN;
    const count = Number(row?.count);
    if (!label || label.length > 200) throw new FormError("Give every line a name of up to 200 characters.");
    if (!Number.isInteger(each) || Math.abs(each) > 1_000_000) {
      throw new FormError(`Enter a whole number for the price of “${label}”.`);
    }
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      throw new FormError(`Enter a quantity from 1 to 100 for “${label}”.`);
    }
    return { label, each, count };
  });
  if (items.length === 0) throw new FormError("Add at least one line.");
  if (items.length > 40) throw new FormError("Use 40 lines or fewer.");
  return items;
}

function quoteFields(form: FormData) {
  const items = quoteItems(form);
  const total = items.reduce((sum, { each, count }) => sum + each * count, 0);
  if (total < 0) throw new FormError("The discount is bigger than the total.");
  if (total > 100_000_000) throw new FormError("The total is too large. Check the prices.");
  const valid_until = date(form, "valid_until", "Valid until");
  if (!valid_until) throw new FormError("Choose how long the quote is valid.");
  return {
    customer_name: required(form, "customer_name", "Customer’s name", 100),
    customer_phone: phoneNumber(form, "customer_phone") || null,
    title: required(form, "title", "What it’s for", 200),
    items,
    total,
    note: optional(form, "note", "Note to the customer", 2000),
    valid_until,
  };
}

export async function createQuote(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    const { data } = await supabase
      .from("quotes")
      .insert({ ...quoteFields(form), enquiry_id: text(form, "enquiry_id") ? recordId(form, "enquiry_id") : null })
      .select("id")
      .single()
      .throwOnError();
    revalidatePath("/admin", "layout");
    redirect(`/admin/quotes/${data.id}`);
  });
}

export async function updateQuote(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    const { data } = await supabase
      .from("quotes")
      .update({ ...quoteFields(form), status: choice(form, "status", QUOTE_STATUSES) })
      .eq("id", recordId(form))
      .select("id")
      .throwOnError();
    mustExist(data);
    revalidatePath("/admin", "layout");
    return { ok: "Quote saved" };
  });
}

/** Opens the customer’s link. A draft becomes sent, and its lead becomes quoted. */
export async function markQuoteSent(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    const { data } = await supabase
      .from("quotes")
      .update({ status: "sent" })
      .eq("id", recordId(form))
      .eq("status", "draft")
      .select("enquiry_id")
      .throwOnError();
    const enquiryId = data[0]?.enquiry_id;
    if (enquiryId) {
      await supabase
        .from("enquiries")
        .update({ status: "quoted" })
        .eq("id", enquiryId)
        .in("status", ["new", "contacted"])
        .throwOnError();
    }
    revalidatePath("/admin", "layout");
    return { ok: "Marked as sent" };
  });
}

export async function deleteQuote(form: FormData) {
  return asStaff("customers", async ({ supabase }) => {
    await supabase.from("quotes").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin", "layout");
    redirect("/admin/quotes");
  });
}

// Website

export async function savePrices(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const { data: fees } = await supabase.from("fees").select("id, label, amount").throwOnError();
    const changed = fees.flatMap(({ id, label, amount }) => {
      const next = text(form, id).replaceAll(",", "");
      if (!/^\d+$/.test(next) || Number(next) > 1_000_000) {
        throw new FormError(`Enter a whole number of dirhams for “${label}”.`);
      }
      return Number(next) === amount ? [] : [{ id, amount: Number(next) }];
    });
    for (const { id, amount } of changed) {
      const { data } = await supabase.from("fees").update({ amount }).eq("id", id).select("id").throwOnError();
      mustExist(data);
    }
    refreshSite();
    return { ok: "Prices are live" };
  });
}

function settingValue(id: string, label: string, kind: string, raw: string) {
  if (!raw) throw new FormError(`Fill in “${label}”.`);
  if (raw.length > 500) throw new FormError(`“${label}” is too long.`);
  if (kind === "number") {
    const value = raw.replaceAll(",", "");
    const isRating = id === "rating";
    if (!(isRating ? /^\d(\.\d)?$/ : /^\d{1,9}$/).test(value) || (isRating && Number(value) > 5)) {
      throw new FormError(isRating ? "Enter a rating from 0 to 5, like 4.6." : `Enter a whole number for “${label}”.`);
    }
    return value;
  }
  if ((id === "phone" || id === "whatsapp") && !/^\+?[0-9]{7,15}$/.test(raw.replace(/[\s().-]/g, ""))) {
    throw new FormError(`Enter a full number for “${label}”, like +971 58 102 9999.`);
  }
  if (id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) throw new FormError("Enter a full email address.");
  if (id === "map_url" && !/^https:\/\/\S+$/.test(raw)) {
    throw new FormError("Paste the whole Google Maps link, starting with https://");
  }
  return raw;
}

export async function saveSettings(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const { data: settings } = await supabase.from("settings").select("id, label, kind, value").throwOnError();
    const changed = settings.flatMap(({ id, label, kind, value }) => {
      const next = settingValue(id, label, kind, text(form, id));
      return next === value ? [] : [{ id, value: next }];
    });
    for (const { id, value } of changed) {
      const { data } = await supabase.from("settings").update({ value }).eq("id", id).select("id").throwOnError();
      mustExist(data);
    }
    refreshSite();
    return { ok: "Business info is live" };
  });
}

function checkTokens(value: string | null) {
  const unknown = value?.match(/\{[^{}]*\}/g)?.find((found) => !TOKENS.some(({ token }) => found === `{${token}}`));
  if (unknown) throw new FormError(`${unknown} isn’t one of the live figures. Check its spelling or remove it.`);
  return value;
}

function faqList(form: FormData, field: string): Faq[] {
  const rows = json(form, field);
  if (!Array.isArray(rows) || rows.length > 30) throw new FormError("Use 30 questions or fewer.");
  return rows.map((row) => {
    const question = String(row?.question ?? "").trim();
    const answer = String(row?.answer ?? "").trim();
    if (!question || !answer) throw new FormError("Every question needs an answer. Fill in or remove the empty one.");
    if (question.length > 300 || answer.length > 3000) throw new FormError(`“${question.slice(0, 60)}” is too long.`);
    checkTokens(question);
    checkTokens(answer);
    return { question, answer };
  });
}

export async function savePage(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    // A page only shows the fields it uses, so save only the ones that were sent.
    const fields: Record<string, string | Faq[] | null> = {
      seo_title: checkTokens(required(form, "seo_title", "Title", 200)),
      seo_description: checkTokens(required(form, "seo_description", "Description", 400)),
    };
    for (const [field, label] of [
      ["headline", "Headline"],
      ["note", "Text under it"],
      ["renewal_headline", "Renewal headline"],
      ["renewal_note", "Renewal text"],
    ]) {
      if (form.has(field)) fields[field] = checkTokens(required(form, field, label, 1000));
    }
    for (const field of ["faqs", "renewal_faqs"]) if (form.has(field)) fields[field] = faqList(form, field);

    const { data } = await supabase
      .from("pages")
      .update(fields)
      .eq("path", text(form, "path"))
      .select("path")
      .throwOnError();
    mustExist(data);
    refreshSite();
    return { ok: "Page is live" };
  });
}

// Blog

/** Keeps old links and Google rankings working when an article’s address changes. */
async function moveAddress(supabase: Staff["supabase"], from: string, to: string) {
  await supabase.from("redirects").delete().eq("from_path", to).throwOnError();
  await supabase.from("redirects").update({ to_path: to }).eq("to_path", from).throwOnError();
  await supabase.from("redirects").upsert({ from_path: from, to_path: to }, { onConflict: "from_path" }).throwOnError();
}

export async function savePost(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const publish = text(form, "status") === "published";
    const slug = text(form, "slug").toLowerCase();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 120) {
      throw new FormError("Use only letters, numbers and single dashes in the web address, like visa-for-parents.");
    }
    const cover = text(form, "cover_url");
    if (cover && !cover.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/blog/`)) {
      throw new FormError("Upload the cover picture again.");
    }
    const fields = {
      slug,
      title: required(form, "title", "Title", 200),
      excerpt: publish ? required(form, "excerpt", "Summary", 400) : text(form, "excerpt").slice(0, 400),
      body: publish ? required(form, "body", "Article", 100_000) : text(form, "body").slice(0, 100_000),
      cover_url: cover || null,
      seo_title: optional(form, "seo_title", "Google title", 200),
      seo_description: optional(form, "seo_description", "Google description", 400),
      status: publish ? "published" : "draft",
    };

    const id = text(form, "id") ? recordId(form) : null;
    const existing = id
      ? (await supabase.from("posts").select("published_at, slug, status").eq("id", id).throwOnError()).data
      : null;
    if (id) mustExist(existing);
    // The date is set the first time it goes live and kept after that.
    const published_at = existing?.[0].published_at ?? (publish ? new Date().toISOString() : null);

    const query = id
      ? supabase.from("posts").update({ ...fields, published_at }).eq("id", id)
      : supabase.from("posts").insert({ ...fields, published_at });
    const { data, error } = await query.select("id");
    if (error?.code === "23505") throw new FormError("Another article already uses this web address. Change it a little.");
    if (error) throw error;
    mustExist(data);

    if (existing?.[0].status === "published" && existing[0].slug !== slug) {
      await moveAddress(supabase, `/blogs/${existing[0].slug}`, `/blogs/${slug}`);
    }

    refreshSite();
    if (!id) redirect(`/admin/blog/${data[0].id}`);
    return { ok: publish ? "Article is live" : "Draft saved" };
  });
}

export async function deletePost(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    await supabase.from("posts").delete().eq("id", recordId(form)).throwOnError();
    refreshSite();
    redirect("/admin/blog");
  });
}

// SEO

/** Every address visitors can open. */
async function livePaths(supabase: Staff["supabase"]) {
  const [pages, posts] = await Promise.all([
    supabase.from("pages").select("path").throwOnError(),
    supabase.from("posts").select("slug").eq("status", "published").throwOnError(),
  ]);
  return [...pages.data.map(({ path }) => String(path)), ...posts.data.map(({ slug }) => `/blogs/${slug}`)];
}

async function chosenPath(supabase: Staff["supabase"], form: FormData, field: string) {
  const path = text(form, field);
  if (!(await livePaths(supabase)).includes(path)) throw new FormError("Choose a page from the list.");
  return path;
}

export async function addKeyword(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const phrase = required(form, "phrase", "Keyword", 100).replace(/\s+/g, " ");
    if (phrase.length < 2) throw new FormError("Enter a longer keyword.");
    const { error } = await supabase.from("keywords").insert({ phrase, path: await chosenPath(supabase, form, "path") });
    if (error?.code === "23505") throw new FormError("You’re already tracking this keyword.");
    if (error) throw error;
    revalidatePath("/admin/seo", "layout");
    return { ok: "Keyword added" };
  });
}

export async function deleteKeyword(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    await supabase.from("keywords").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin/seo", "layout");
    return { ok: "Keyword deleted" };
  });
}

/** Saves the positions that were filled in. Empty ones are left alone. */
export async function savePositions(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const checked_on = date(form, "checked_on", "Checked on");
    if (!checked_on) throw new FormError("Choose the day you checked.");
    if (checked_on > dubaiDate()) throw new FormError("The day you checked can’t be in the future.");
    const { data: keywords } = await supabase.from("keywords").select("id, phrase").throwOnError();
    const rows = keywords.flatMap(({ id, phrase }) => {
      const value = text(form, `position-${id}`);
      if (!value) return [];
      if (!/^\d{1,3}$/.test(value)) throw new FormError(`Enter a whole number for “${phrase}”, or 0 if you didn’t find it.`);
      const position = Number(value);
      return [{ keyword_id: id, checked_on, position: position >= 1 && position <= 100 ? position : null }];
    });
    if (rows.length === 0) throw new FormError("Enter at least one position.");
    await supabase.from("keyword_ranks").upsert(rows, { onConflict: "keyword_id,checked_on" }).throwOnError();
    revalidatePath("/admin/seo", "layout");
    return { ok: rows.length === 1 ? "1 position saved" : `${rows.length} positions saved` };
  });
}

export async function addTask(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const url = optional(form, "url", "Link", 500);
    if (url && !/^https?:\/\/\S+$/.test(url)) throw new FormError("Paste the whole link, starting with https://");
    await supabase
      .from("seo_tasks")
      .insert({
        title: required(form, "title", "What to do", 200),
        kind: choice(form, "kind", TASK_KINDS),
        url,
        note: optional(form, "note", "Note", 2000),
        due_on: date(form, "due_on", "Do it by"),
        done_on: text(form, "done") ? dubaiDate() : null,
      })
      .throwOnError();
    revalidatePath("/admin/seo", "layout");
    return { ok: "Task added" };
  });
}

export async function finishTask(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const { data } = await supabase
      .from("seo_tasks")
      .update({ done_on: text(form, "undo") ? null : dubaiDate() })
      .eq("id", recordId(form))
      .select("id")
      .throwOnError();
    mustExist(data);
    revalidatePath("/admin/seo", "layout");
    return { ok: "Saved" };
  });
}

export async function deleteTask(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    await supabase.from("seo_tasks").delete().eq("id", recordId(form)).throwOnError();
    revalidatePath("/admin/seo", "layout");
    return { ok: "Task deleted" };
  });
}

/** Turns a pasted address into the part after familyvisauae.ae. */
function oldPath(line: string) {
  const address = line.replace(/^(https?:\/\/)?(www\.)?familyvisauae\.ae(?=\/|$)/i, "");
  if (/^https?:/i.test(address)) throw new FormError(`${line} is on another website. Only familyvisauae.ae addresses work here.`);
  if (/[?#]/.test(address)) throw new FormError(`Remove everything from the ? or # in ${line}`);
  const path = cleanPath(address);
  if (!path || path === "/" || path.length > 300) throw new FormError(`${line} isn’t an old page’s address.`);
  if (/^\/(admin|quote|_next|api)(\/|$)/.test(path)) throw new FormError(`${path} is used by the website itself.`);
  return path;
}

export async function addRedirects(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    const lines = required(form, "from", "Old addresses", 20_000).split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length > 100) throw new FormError("Add 100 addresses or fewer at a time.");
    const from = [...new Set(lines.map(oldPath))];
    const live = await livePaths(supabase);
    const inUse = from.find((path) => live.includes(path));
    if (inUse) throw new FormError(`${inUse} is a page on the website now, so it can’t lead somewhere else.`);
    const to_path = await chosenPath(supabase, form, "to");
    await supabase
      .from("redirects")
      .upsert(from.map((from_path) => ({ from_path, to_path })), { onConflict: "from_path" })
      .throwOnError();
    refreshSite();
    return { ok: from.length === 1 ? "Old link is working" : `${from.length} old links are working` };
  });
}

export async function deleteRedirect(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    await supabase.from("redirects").delete().eq("id", recordId(form)).throwOnError();
    refreshSite();
    return { ok: "Old link deleted" };
  });
}

export async function saveSeoSettings(form: FormData) {
  return asStaff("website", async ({ supabase }) => {
    // People often paste the whole tag, so take the code out of it.
    const code = (field: string) => /content\s*=\s*["']([^"']+)["']/i.exec(text(form, field))?.[1].trim() ?? text(form, field);
    const values = {
      google_verification: code("google_verification"),
      bing_verification: code("bing_verification"),
      analytics_id: text(form, "analytics_id").toUpperCase(),
    };
    if (values.google_verification && !/^[A-Za-z0-9_-]{20,100}$/.test(values.google_verification)) {
      throw new FormError("That isn’t a Search Console code. Copy the whole HTML tag Google gives you.");
    }
    if (values.bing_verification && !/^[A-Za-z0-9]{16,64}$/.test(values.bing_verification)) {
      throw new FormError("That isn’t a Bing code. Copy the whole meta tag Bing gives you.");
    }
    if (values.analytics_id && !/^G-[A-Z0-9]{4,20}$/.test(values.analytics_id)) {
      throw new FormError("Enter a Google Analytics ID that starts with G-");
    }
    for (const [id, value] of Object.entries(values)) {
      const { data } = await supabase.from("seo_settings").update({ value }).eq("id", id).select("id").throwOnError();
      mustExist(data);
    }
    refreshSite();
    return { ok: "Saved to the website" };
  });
}
