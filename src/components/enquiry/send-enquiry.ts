"use server";

import { MEMBERS, type MemberId } from "@/components/sections/hero-data";
import { createClient } from "@/lib/supabase/server";

export type EnquiryState = {
  status: "idle" | "success" | "error";
  /** What to fix, by field. */
  errors?: { name?: string; phone?: string; bringing?: string; message?: string };
  /** Shown when nothing the visitor typed is at fault. */
  failure?: string;
};

const text = (form: FormData, field: string) => {
  const value = form.get(field);
  return typeof value === "string" ? value.trim() : "";
};

export async function sendEnquiry(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
  // People never see this field, so only bots fill it in.
  if (text(form, "website")) return { status: "success" };

  const name = text(form, "name");
  const phone = text(form, "phone").replace(/[\s().-]/g, "").replace(/^00/, "+");
  const message = text(form, "message");
  const kind = text(form, "kind") === "renewal" ? "renewal" : "new";
  const chosen = form.getAll("bringing");
  const bringing: MemberId[] = MEMBERS.map(({ id }) => id).filter((id) => chosen.includes(id));

  // The same limits are set on the enquiries table.
  const errors: EnquiryState["errors"] = {};
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Use 100 characters or fewer.";
  if (!/^\+?[0-9]{7,15}$/.test(phone)) errors.phone = "Enter a full phone number, like 050 123 4567.";
  if (bringing.length === 0) errors.bringing = "Choose at least one.";
  if (message.length > 1000) errors.message = "Use 1,000 characters or fewer.";
  if (Object.keys(errors).length > 0) return { status: "error", errors };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("enquiries")
      .insert({ name, phone, bringing, kind, message: message || null });
    if (error) throw error;
  } catch (error) {
    console.error("Saving an enquiry failed:", error);
    return {
      status: "error",
      failure: "Your request wasn’t sent. Try again, or message us on WhatsApp.",
    };
  }
  return { status: "success" };
}
