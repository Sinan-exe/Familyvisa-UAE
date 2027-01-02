"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import type { FormAction } from "@/lib/admin/form";
import { Spinner } from "./spinner";

const base =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-medium transition-[background-color] duration-150 disabled:cursor-default disabled:opacity-50 aria-busy:cursor-progress aria-busy:opacity-80!";

/** Asks once more before deleting. */
export function DeleteButton({
  action,
  id,
  label,
  warning,
  working = "Deleting…",
}: {
  action: FormAction; id: number | string; label: string; warning?: string; working?: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className={`${base} text-danger hover:bg-danger/8`}>
        {label}
      </button>
    );
  }

  const remove = () =>
    startTransition(async () => {
      const data = new FormData();
      data.set("id", String(id));
      try {
        setError((await action(data)).error);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setError("That didn’t work. Check your connection and try again.");
      }
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <p role={error ? "alert" : undefined} className="text-[0.9375rem] text-ink-soft">
        {error ?? warning ?? "This can’t be undone."}
      </p>
      <button type="button" autoFocus disabled={pending} aria-busy={pending} onClick={remove} className={`${base} bg-danger text-white hover:bg-danger/90`}>
        {pending && <Spinner />}
        {pending ? working : label}
      </button>
      <button type="button" disabled={pending} onClick={() => setAsking(false)} className={`${base} hover:bg-ink/6`}>
        Cancel
      </button>
    </div>
  );
}
