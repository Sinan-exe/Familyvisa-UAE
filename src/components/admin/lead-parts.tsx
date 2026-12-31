import Link from "next/link";
import { MEMBERS } from "@/components/sections/hero-data";
import { dubaiDate, formatDate } from "@/lib/dates";
import { LEAD_SOURCES, LEAD_STATUSES, labelOf, type Lead } from "@/lib/admin/types";
import { Field, inputClass, Select, Status } from "./ui";

const WHO: Record<string, string> = { spouse: "Spouse", children: "Children", parents: "Parents" };

export const visaFor = ({ bringing, kind }: Pick<Lead, "bringing" | "kind">) =>
  `${bringing.map((id) => WHO[id]).join(", ")} (${kind === "renewal" ? "renewal" : "new visa"})`;

export function FollowUp({ on, status }: Pick<Lead, "status"> & { on: string | null }) {
  if (!on || status === "won" || status === "lost") return null;
  const today = dubaiDate();
  const due = on <= today;
  return (
    <span className={`text-[0.9375rem] ${due ? "font-medium text-danger" : "text-ink-soft"}`}>
      {on === today ? "Follow up today" : on < today ? `Follow-up was ${formatDate(on)}` : `Follow up ${formatDate(on)}`}
    </span>
  );
}

export function LeadList({ leads }: { leads: Lead[] }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {leads.map((lead) => (
        <li key={lead.id}>
          <Link
            href={`/admin/leads/${lead.id}`}
            className="grid gap-x-6 gap-y-1 px-5 py-4 transition-[background-color] duration-150 -outline-offset-2 hover:bg-mist sm:grid-cols-[1.2fr_1.3fr_auto] sm:items-center"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold">{lead.name}</span>
              <span className="block text-[0.9375rem] text-ink-soft tabular-nums">{lead.phone}</span>
            </span>
            <span className="min-w-0">
              <span className="block text-[0.9375rem]">{visaFor(lead)}</span>
              <FollowUp on={lead.follow_up_on} status={lead.status} />
            </span>
            <span className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
              <Status id={lead.status} label={labelOf(LEAD_STATUSES, lead.status)} />
              <span className="text-sm text-ink-soft">{formatDate(lead.created_at)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LeadFields({ lead }: { lead?: Lead }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Name">
        <input name="name" required maxLength={100} defaultValue={lead?.name} autoComplete="off" className={inputClass} />
      </Field>
      <Field label="Phone number">
        <input name="phone" type="tel" required defaultValue={lead?.phone} autoComplete="off" className={inputClass} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="font-medium">Visa for</legend>
        <div className="mt-1 flex flex-wrap gap-x-6">
          {MEMBERS.map(({ id }) => (
            <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                name="bringing"
                value={id}
                defaultChecked={lead?.bringing.includes(id)}
                className="size-5 cursor-pointer accent-palm"
              />
              {WHO[id]}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Type">
        <Select
          name="kind"
          defaultValue={lead?.kind ?? "new"}
          options={[
            { id: "new", label: "New visa" },
            { id: "renewal", label: "Renewal" },
          ]}
        />
      </Field>
      <Field label="Came from">
        <Select name="source" defaultValue={lead?.source ?? "whatsapp"} options={LEAD_SOURCES} />
      </Field>
      <Field label="Status">
        <Select name="status" defaultValue={lead?.status ?? "new"} options={LEAD_STATUSES} />
      </Field>
      <Field label="Follow up on" hint="It appears under Today on this date.">
        <input name="follow_up_on" type="date" defaultValue={lead?.follow_up_on ?? ""} className={inputClass} />
      </Field>
      <Field label="What they asked" className="sm:col-span-2">
        <textarea name="message" rows={4} maxLength={1000} defaultValue={lead?.message ?? ""} className={inputClass} />
      </Field>
    </div>
  );
}
