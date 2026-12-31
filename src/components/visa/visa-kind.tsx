"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Segmented } from "@/components/segmented";

export type Kind = "new" | "renewal";

export const KINDS = [
  { id: "new", label: "New visa" },
  { id: "renewal", label: "Renewal" },
] as const;

export const KindContext = createContext<{ kind: Kind; setKind: (kind: Kind) => void } | null>(null);

export function useKind() {
  const value = useContext(KindContext);
  if (!value) throw new Error("useKind needs a VisaKind around it");
  return value;
}

/** Remembers whether the visitor is applying or renewing, for everything inside. */
export function VisaKind({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<Kind>("new");
  return <KindContext value={{ kind, setKind }}>{children}</KindContext>;
}

/** Shows its children for one of the two answers only. */
export function When({ kind, children }: { kind: Kind; children: ReactNode }) {
  return useKind().kind === kind ? children : null;
}

export function KindSwitch() {
  const { kind, setKind } = useKind();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
      <p className="font-medium">Is this a new visa or a renewal?</p>
      <div className="[&_fieldset]:bg-white/60">
        <Segmented
          legend="Is this a new visa or a renewal?"
          name="visa-kind"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
      </div>
    </div>
  );
}
