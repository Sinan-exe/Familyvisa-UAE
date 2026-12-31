"use client";

import { startTransition, useActionState, useContext, useState, type ReactNode } from "react";
import Image from "next/image";
import { CircleCheck } from "lucide-react";
import { Segmented } from "@/components/segmented";
import { MEMBERS, type MemberId } from "@/components/sections/hero-data";
import { KINDS, KindContext, type Kind } from "@/components/visa/visa-kind";
import { COMPANY } from "@/lib/site";
import { sendEnquiry, type EnquiryState } from "./send-enquiry";

const INITIAL: EnquiryState = { status: "idle" };
const FIELD =
  "w-full rounded-2xl border border-ink/20 bg-white px-4 text-base aria-invalid:border-danger";

/** For people who’d rather leave a number than message us on WhatsApp. */
export function Enquiry({ who }: { who?: MemberId }) {
  const [state, action, pending] = useActionState(sendEnquiry, INITIAL);
  // Follows the answer at the top of a visa page until it’s changed here.
  const pageKind = useContext(KindContext)?.kind ?? "new";
  const [chosenKind, setChosenKind] = useState<Kind | null>(null);
  const errors = state.errors ?? {};

  return (
    <section id="enquiry" aria-labelledby="enquiry-title" className="px-5 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 lg:grid-cols-[1fr_32rem]">
        <div className="flex flex-col justify-between">
          <div>
            <h2
              id="enquiry-title"
              className="text-[clamp(1.875rem,4.4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
            >
              Rather we called you?
            </h2>
            <p className="mt-4 max-w-[42ch] text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
              Leave your number and we’ll get in touch. You don’t need any papers ready.
            </p>
          </div>
          <Image
            src="/stickers/holding-money.webp"
            alt=""
            width={640}
            height={640}
            className="sticker mt-8 hidden h-auto! max-w-72 lg:block"
          />
        </div>

        <div className="rounded-[1.75rem] bg-white p-6 shadow-(--shadow-panel) sm:rounded-[2.25rem] sm:p-9">
          {state.status === "success" ? (
            <div
              role="status"
              tabIndex={-1}
              ref={(node) => node?.focus()}
              className="flex min-h-80 flex-col items-center justify-center text-center outline-none!"
            >
              <CircleCheck size={48} strokeWidth={1.75} absoluteStrokeWidth aria-hidden className="text-palm" />
              <p className="mt-4 text-2xl font-bold tracking-[-0.02em]">Request sent</p>
              <p className="mt-2 max-w-[34ch] leading-relaxed text-pretty text-ink-soft">
                We’ll contact you on the number you gave us.
              </p>
            </div>
          ) : (
            // Submitted by hand, because React clears a form after its action, even on an error.
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                startTransition(() => action(data));
              }}
              className="grid gap-6"
            >
              <Field id="enquiry-name" label="Your name" error={errors.name}>
                <input
                  id="enquiry-name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby="enquiry-name-error"
                  className={`h-13 ${FIELD}`}
                />
              </Field>

              <Field id="enquiry-phone" label="Phone or WhatsApp number" error={errors.phone}>
                <input
                  id="enquiry-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={30}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby="enquiry-phone-error"
                  className={`h-13 ${FIELD}`}
                />
              </Field>

              <fieldset aria-describedby="enquiry-bringing-error">
                <legend className="mb-2 font-medium">Who is it for?</legend>
                <div className="flex flex-wrap gap-2">
                  {MEMBERS.map(({ id, label }) => (
                    <label
                      key={id}
                      className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full bg-mist ps-4 pe-5 transition-[background-color] duration-150 has-checked:bg-highlight has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-palm"
                    >
                      <input
                        type="checkbox"
                        name="bringing"
                        value={id}
                        defaultChecked={id === who}
                        className="size-4.5 cursor-pointer accent-palm outline-none!"
                      />
                      <span className="inline-block first-letter:uppercase">{label}</span>
                    </label>
                  ))}
                </div>
                <FieldError id="enquiry-bringing-error">{errors.bringing}</FieldError>
              </fieldset>

              <Segmented
                legend="New visa or renewal?"
                name="kind"
                options={KINDS}
                value={chosenKind ?? pageKind}
                onChange={setChosenKind}
              />

              <Field id="enquiry-message" label="Anything else? (optional)" error={errors.message}>
                <textarea
                  id="enquiry-message"
                  name="message"
                  rows={3}
                  maxLength={1000}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby="enquiry-message-error"
                  className={`block py-3 ${FIELD}`}
                />
              </Field>

              <div aria-hidden className="absolute -left-[999rem]">
                <label>
                  Leave this empty
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={pending}
                  className="min-h-13 w-full cursor-pointer rounded-full bg-palm px-6 font-medium text-white transition-[background-color,scale] duration-150 ease-out hover:bg-palm-deep active:scale-[0.97] disabled:cursor-default disabled:bg-ink-soft"
                >
                  {pending ? "Sending…" : "Ask for a call"}
                </button>
                <p role="alert" className="text-sm text-danger not-empty:mt-3">
                  {state.failure}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-pretty text-ink-soft">
                  We use these details to answer your request. Please don’t send passport or ID
                  numbers here. Read our{" "}
                  <a
                    href={`${COMPANY.url}privacy-policy`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-ink"
                  >
                    privacy policy
                  </a>
                  .
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      {children}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

function FieldError({ id, children }: { id: string; children?: string }) {
  return (
    <p id={id} aria-live="polite" className="text-sm text-danger not-empty:mt-2">
      {children}
    </p>
  );
}
