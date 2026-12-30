// Dates are whole days since 1970, so adding and comparing them never meets a time zone.
export type Day = number;

const DAY_MS = 86_400_000;

export function toDay(year: number, month: number, date: number): Day {
  return Date.UTC(year, month - 1, date) / DAY_MS;
}

/** The visitor's own calendar date. */
export function today(): Day {
  const now = new Date();
  return toDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

const formatter = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" });
  return (day: Day) => format.format(day * DAY_MS);
};

export const formatDay = formatter({ day: "numeric", month: "long" });
export const formatFull = formatter({ day: "numeric", month: "long", year: "numeric" });
export const formatWeekday = formatter({ weekday: "short", day: "numeric", month: "short" });
export const formatMonth = formatter({ month: "short" });

/** An .ics file with one all-day event per date. */
function toCalendar(events: { day: Day; title: string }[]): string {
  const stamp = (day: Day) =>
    new Date(day * DAY_MS).toISOString().slice(0, 10).replaceAll("-", "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//familyvisauae.ae//Family visa//EN",
    ...events.flatMap(({ day, title }) => [
      "BEGIN:VEVENT",
      `UID:${day}-${title.toLowerCase().replaceAll(/[^a-z]+/g, "-")}@familyvisauae.ae`,
      `DTSTAMP:${stamp(today())}T000000Z`,
      `DTSTART;VALUE=DATE:${stamp(day)}`,
      `DTEND;VALUE=DATE:${stamp(day + 1)}`,
      `SUMMARY:${title}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function downloadCalendar(filename: string, events: { day: Day; title: string }[]) {
  const url = URL.createObjectURL(new Blob([toCalendar(events)], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
