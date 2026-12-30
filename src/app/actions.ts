"use server";

import { createClient } from "@/lib/supabase/server";

export type QuoteState = {
  status: "idle" | "success" | "error";
  message?: string;
  email?: string;
};

export async function requestQuote(
  _previous: QuoteState,
  formData: FormData,
): Promise<QuoteState> {
  const value = formData.get("email");
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      message: "Enter a full email address, like name@example.com.",
      email,
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("quote_requests").insert({ email });
    if (error) throw error;
  } catch (error) {
    console.error("Saving a quote request failed:", error);
    return {
      status: "error",
      message: "Your request wasn’t sent. Try again, or message us on WhatsApp.",
      email,
    };
  }

  return { status: "success", email };
}
