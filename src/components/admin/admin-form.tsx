"use client";

import { createContext, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import type { ActionResult, FormAction } from "@/lib/admin/form";
import { Spinner } from "./spinner";
import { primaryButton } from "./ui";

const FormContext = createContext({ dirty: false, pending: false, touch: () => {} });

/** Lets controls inside a form say something changed, or wait until it's saved. */
export const useAdminForm = () => useContext(FormContext);

/**
 * Submits by hand, because React empties a form after its action runs and people
 * would lose what they typed when something needs fixing.
 */
export function AdminForm({
  action,
  children,
  submit = "Save changes",
  working = "Saving…",
  resetOnSave = false,
  sticky = false,
  guard = true,
  className = "space-y-6",
}: {
  action: FormAction;
  children: ReactNode;
  submit?: string;
  working?: string;
  resetOnSave?: boolean;
  /** Keeps the save button in view on long forms. */
  sticky?: boolean;
  /** Asks before leaving with unsaved changes. */
  guard?: boolean;
  className?: string;
}) {
  const [result, setResult] = useState<ActionResult>({});
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const edits = useRef(0);

  useEffect(() => {
    if (!dirty || !guard) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // Links inside the panel don't reload the page, so the browser's own warning never shows.
    const ask = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target || link.origin !== location.origin) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!window.confirm("Leave without saving your changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
    };
  }, [dirty, guard]);

  const touch = () => {
    edits.current += 1;
    setDirty(true);
    setResult({});
  };

  return (
    <FormContext value={{ dirty, pending, touch }}>
      <form
        method="post"
        className={className}
        onChange={touch}
        onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const form = event.currentTarget;
          const button = (event.nativeEvent as SubmitEvent).submitter;
          const data = new FormData(form, button);
          const editsSent = edits.current;
          startTransition(async () => {
            let next: ActionResult;
            try {
              next = await action(data);
            } catch (error) {
              unstable_rethrow(error);
              next = { error: "That didn’t save. Check your connection and try again." };
            }
            setResult(next);
            if (!next.error) {
              // Anything typed while it was saving still needs saving.
              if (edits.current === editsSent) setDirty(false);
              if (resetOnSave) form.reset();
            }
          });
        }}
      >
        {children}
        <div
          className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${sticky ? "sticky bottom-0 z-10 -mx-5 border-t border-line bg-paper px-5 py-3 sm:-mx-8 sm:px-8" : ""}`}
        >
          <button type="submit" disabled={pending} aria-busy={pending} className={primaryButton}>
            {pending && <Spinner />}
            {pending ? working : submit}
          </button>
          <p role="status" className="text-[0.9375rem] text-ink-soft">
            {result.ok ?? (sticky && dirty && !result.error && !pending ? "You have unsaved changes" : "")}
          </p>
          <p role="alert" className="text-[0.9375rem] font-medium text-danger empty:hidden">
            {result.error}
          </p>
        </div>
      </form>
    </FormContext>
  );
}
