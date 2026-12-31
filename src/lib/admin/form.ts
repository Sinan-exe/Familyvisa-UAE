import type { Choice } from "./types";

export type ActionResult = { ok?: string; error?: string };
export type FormAction = (form: FormData) => Promise<ActionResult>;

/** Thrown for mistakes the person can fix. The message is shown to them. */
export class FormError extends Error {}

export function text(form: FormData, field: string) {
  const value = form.get(field);
  return typeof value === "string" ? value.trim().replace(/\r\n/g, "\n") : "";
}

export function required(form: FormData, field: string, label: string, max: number) {
  const value = text(form, field);
  if (!value) throw new FormError(`Fill in “${label}”.`);
  return limited(value, label, max);
}

export function optional(form: FormData, field: string, label: string, max: number) {
  return limited(text(form, field), label, max) || null;
}

function limited(value: string, label: string, max: number) {
  if (value.length > max) {
    throw new FormError(`“${label}” is too long. Use ${max.toLocaleString("en-US")} characters or fewer.`);
  }
  return value;
}

export function choice<Id extends string>(form: FormData, field: string, choices: readonly Choice<Id>[]) {
  const found = choices.find(({ id }) => id === text(form, field));
  if (!found) throw new FormError("Choose one of the options in the list.");
  return found.id;
}

export function phoneNumber(form: FormData, field: string) {
  const phone = text(form, field).replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (phone && !/^\+?[0-9]{7,15}$/.test(phone)) {
    throw new FormError("Enter a full phone number, like 050 123 4567.");
  }
  return phone;
}

export function date(form: FormData, field: string, label: string) {
  const value = text(form, field);
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(parsed.getTime())) {
    throw new FormError(`“${label}” isn’t a real date.`);
  }
  return value;
}

export function recordId(form: FormData, field = "id") {
  const id = Number(text(form, field));
  if (!Number.isSafeInteger(id) || id < 1) throw new FormError("Reload the page and try again.");
  return id;
}

export function json(form: FormData, field: string): unknown {
  try {
    return JSON.parse(text(form, field));
  } catch {
    throw new FormError("Reload the page and try again.");
  }
}
