"use client";

import { useEffect } from "react";
import { primaryButton } from "@/components/admin/ui";

export default function PanelError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold tracking-[-0.03em]">This page didn’t load</h1>
      <p className="mt-2 mb-6 text-ink-soft">Check your internet connection. Nothing you saved is lost.</p>
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Try again
      </button>
    </div>
  );
}
