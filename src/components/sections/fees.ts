// AED, for a 2-year family visa. Copied on 30 December 2026 from the fee table behind the
// calculator on the current familyvisauae.ae. Update both together until that site is retired.
export const FEES = {
  entryPermitOutside: 550,
  entryPermitInside: 1190,
  changeStatus: 690,
  medical: 320,
  emiratesId: 390,
  residence: 550,
  familyFile: 270,
  service: 150,
};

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

export function receiptFor({ family, kind, inside, hasFile }: Trip): Line[] {
  const adults = family.spouse + family.over18 + family.parents;
  const people = adults + family.under18;
  if (people === 0) return [];

  const isNew = kind === "new";
  const lines: Line[] = [
    {
      id: "permit",
      label: "Entry permit",
      hint: inside ? "Issued inside the UAE" : "Lets them fly in",
      each: inside ? FEES.entryPermitInside : FEES.entryPermitOutside,
      count: isNew ? people : 0,
    },
    {
      id: "status",
      label: "Change of status",
      hint: "Switches them without leaving the UAE",
      each: FEES.changeStatus,
      count: isNew && inside ? people : 0,
    },
    { id: "medical", label: "Medical test", hint: "Age 18 and over", each: FEES.medical, count: adults },
    { id: "id", label: "Emirates ID", hint: "Their UAE identity card", each: FEES.emiratesId, count: people },
    { id: "residence", label: "Residence visa", hint: "Lets them live here", each: FEES.residence, count: people },
    {
      id: "file",
      label: "Family file",
      hint: "Paid once, the first time you sponsor",
      each: FEES.familyFile,
      count: isNew && !hasFile ? 1 : 0,
    },
    { id: "service", label: "Our service charge", hint: "Fixed, per application", each: FEES.service, count: 1 },
  ];
  return lines.filter(({ count }) => count > 0);
}

export const totalOf = (lines: Line[]) => lines.reduce((sum, { each, count }) => sum + each * count, 0);

export const formatAed = (amount: number) => amount.toLocaleString("en-US");
