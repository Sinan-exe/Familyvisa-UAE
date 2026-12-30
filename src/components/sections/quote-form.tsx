"use client";

import { useActionState } from "react";
import Image from "next/image";
import { CircleCheck } from "lucide-react";
import { requestQuote, type QuoteState } from "@/app/actions";

const INITIAL: QuoteState = { status: "idle" };

export function QuoteForm() {
  const [state, action, pending] = useActionState(requestQuote, INITIAL);
  const failed = state.status === "error";

  return (
    <div className="mx-auto mt-7 max-w-md">
      {state.status === "success" ? (
        <p
          role="status"
          className="flex min-h-[4.125rem] items-center justify-center gap-2.5 rounded-full bg-highlight px-6 font-medium"
        >
          <CircleCheck size={20} strokeWidth={2} absoluteStrokeWidth aria-hidden />
          Request sent
        </p>
      ) : (
        <form
          action={action}
          noValidate
          className={`flex items-center rounded-full border bg-white p-1.5 shadow-(--shadow-panel) has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-palm ${
            failed ? "border-danger" : "border-transparent"
          }`}
        >
          <label htmlFor="quote-email" className="sr-only">
            Email address
          </label>
          <input
            id="quote-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="name@example.com"
            defaultValue={state.email}
            aria-invalid={failed}
            aria-describedby="quote-hint"
            className="min-h-13 min-w-0 flex-1 bg-transparent ps-4 pe-2 text-base outline-none! sm:ps-5 placeholder:text-ink-faint"
          />
          <button
            type="submit"
            disabled={pending}
            className="min-h-13 shrink-0 cursor-pointer rounded-full bg-ink px-5 font-medium sm:px-6 whitespace-nowrap text-white transition-[background-color,scale] duration-150 ease-out hover:bg-palm-deep active:scale-[0.97] disabled:cursor-default disabled:bg-ink-soft max-[22.5rem]:px-4"
          >
            {pending ? "Sending…" : "Get my quote"}
          </button>
        </form>
      )}

      <p
        id="quote-hint"
        aria-live="polite"
        className={`mt-3.5 flex min-h-10 items-center sm:min-h-6 justify-center gap-2 text-sm text-balance wrap-anywhere ${
          failed ? "text-danger" : "text-ink-soft"
        }`}
      >
        {failed ? (
          state.message
        ) : (
          <>
            <Image
              src="/stickers/money.webp"
              alt=""
              width={48}
              height={48}
              className="size-6"
            />
            {state.status === "success"
              ? `We’ll email your quote to ${state.email}.`
              : "Free, with every government fee listed."}
          </>
        )}
      </p>
    </div>
  );
}
