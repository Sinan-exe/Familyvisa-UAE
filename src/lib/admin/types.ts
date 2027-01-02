import type { MemberId } from "@/components/sections/hero-data";

export type Choice<Id extends string> = { id: Id; label: string };

/** What each role opens. The database enforces the same rules in private.can(). */
export const ROLES = [
  { id: "sales", label: "Sales", text: "Leads and quotes", areas: ["customers"] },
  { id: "editor", label: "Website editor", text: "Prices, business info, pages, blog and SEO", areas: ["website"] },
  { id: "admin", label: "Admin", text: "Everything, including staff", areas: ["customers", "website", "staff"] },
] as const;
export type Role = (typeof ROLES)[number]["id"];
export type Area = "customers" | "website" | "staff";
export const canOpen = (role: Role, area: Area) =>
  ROLES.some(({ id, areas }) => id === role && (areas as readonly Area[]).includes(area));

export type StaffMember = { user_id: string; name: string; email: string; role: Role };
export const MIN_PASSWORD = 10;

export const LEAD_STATUSES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "quoted", label: "Quoted" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number]["id"];

export const LEAD_SOURCES = [
  { id: "website", label: "Website form" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "phone", label: "Phone call" },
  { id: "walk-in", label: "Walk-in" },
  { id: "referral", label: "Referral" },
  { id: "other", label: "Other" },
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number]["id"];

export type Lead = {
  id: number;
  created_at: string;
  name: string;
  phone: string;
  bringing: MemberId[];
  kind: "new" | "renewal";
  message: string | null;
  status: LeadStatus;
  source: LeadSource;
  follow_up_on: string | null;
};

export type LeadNote = { id: number; body: string; author: string; created_at: string };

export const QUOTE_STATUSES = [
  { id: "draft", label: "Draft" },
  { id: "sent", label: "Sent" },
  { id: "accepted", label: "Accepted" },
  { id: "declined", label: "Declined" },
] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number]["id"];

export type QuoteItem = { label: string; each: number; count: number };

export type Quote = {
  id: number;
  token: string;
  enquiry_id: number | null;
  customer_name: string;
  customer_phone: string | null;
  title: string;
  items: QuoteItem[];
  total: number;
  note: string | null;
  valid_until: string;
  status: QuoteStatus;
  created_at: string;
};

export const labelOf = (choices: readonly Choice<string>[], id: string) =>
  choices.find((choice) => choice.id === id)?.label ?? id;

export const TASK_KINDS = [
  { id: "content", label: "Write or update an article" },
  { id: "page", label: "Improve a page" },
  { id: "backlink", label: "Link from another website" },
  { id: "profile", label: "Google Business Profile and reviews" },
  { id: "technical", label: "Technical" },
  { id: "other", label: "Other" },
] as const;

export type SeoTask = {
  id: number;
  title: string;
  kind: (typeof TASK_KINDS)[number]["id"];
  url: string | null;
  note: string | null;
  due_on: string | null;
  done_on: string | null;
};

/** No position means it wasn't in the first 100 results that day. */
export type Rank = { checked_on: string; position: number | null };
export type Keyword = { id: number; phrase: string; path: string; keyword_ranks: Rank[] };
