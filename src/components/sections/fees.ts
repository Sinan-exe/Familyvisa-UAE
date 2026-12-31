import type { Fees } from "@/lib/site";

export { formatAed } from "@/lib/site";

export type Family = { spouse: number; under18: number; over18: number; parents: number };

export type Trip = {
  family: Family;
  kind: "new" | "renewal";
  /** Already in the UAE, for example on a visit visa. */
  inside: boolean;
  /** The sponsor has brought family over before. */
  hasFile: boolean;
};

export type Line = { id: string; label: string; hint?: string; each: number; count: number };

export function receiptFor({ family, kind, inside, hasFile }: Trip, fees: Fees): Line[] {
  const adults = family.spouse + family.over18 + family.parents;
  const people = adults + family.under18;
  if (people === 0) return [];

  const isNew = kind === "new";
  const lines: Line[] = [
    {
      id: "permit",
      label: "Entry permit",
      hint: inside ? "Issued inside the UAE" : "Lets them fly in",
      each: inside ? fees.entryPermitInside : fees.entryPermitOutside,
      count: isNew ? people : 0,
    },
    {
      id: "status",
      label: "Change of status",
      hint: "Switches them without leaving the UAE",
      each: fees.changeStatus,
      count: isNew && inside ? people : 0,
    },
    { id: "medical", label: "Medical test", hint: "Age 18 and over", each: fees.medical, count: adults },
    { id: "id", label: "Emirates ID", hint: "Their UAE identity card", each: fees.emiratesId, count: people },
    { id: "residence", label: "Residence visa", hint: "Lets them live here", each: fees.residence, count: people },
    {
      id: "file",
      label: "Family file",
      hint: "Paid once, the first time you sponsor",
      each: fees.familyFile,
      count: isNew && !hasFile ? 1 : 0,
    },
    { id: "service", label: "Our service charge", hint: "Fixed, per application", each: fees.service, count: 1 },
  ];
  return lines.filter(({ count }) => count > 0);
}

export const totalOf = (lines: Line[]) => lines.reduce((sum, { each, count }) => sum + each * count, 0);
