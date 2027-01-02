"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { finishTask } from "@/lib/admin/actions";
import { Spinner } from "./spinner";
import { quietButton } from "./ui";

export function FinishTaskButton({ id, done, title }: { id: number; done: boolean; title: string }) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      const data = new FormData();
      data.set("id", String(id));
      if (done) data.set("undo", "1");
      try {
        setError((await finishTask(data)).error);
      } catch (thrown) {
        unstable_rethrow(thrown);
        setError("That didn’t save. Check your connection and try again.");
      }
    });

  return (
    <>
      <button type="button" disabled={pending} aria-busy={pending} onClick={save} className={quietButton}>
        {pending && <Spinner />}
        {pending ? "Saving…" : done ? "Not done yet" : "Mark as done"}
        <span className="sr-only">: {title}</span>
      </button>
      {error && (
        <p role="alert" className="text-[0.9375rem] text-danger">
          {error}
        </p>
      )}
    </>
  );
}
