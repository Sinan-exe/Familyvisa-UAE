const TIME_ZONE = "Asia/Dubai";

/** Today in Dubai as YYYY-MM-DD, moved by a number of days. */
export function dubaiDate(addDays = 0) {
  const day = new Date(Date.now() + addDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(day);
}

/** "31 Dec 2026", from a date or a timestamp. */
export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric" }).format(
    new Date(value),
  );

/** "31 Dec, 14:05" */
export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
