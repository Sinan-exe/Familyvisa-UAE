import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

export const inputClass =
  "block w-full min-h-11 rounded-lg border border-ink/20 bg-white px-3.5 py-2.5 text-base placeholder:text-ink-faint transition-[border-color] duration-150 hover:border-ink/40 focus-visible:border-palm focus-visible:outline-offset-0";

const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4.5 text-[0.9375rem] font-medium transition-[background-color,scale,opacity] duration-150 ease-out active:scale-[0.98] disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-50 aria-busy:cursor-progress aria-busy:opacity-80!";
export const primaryButton = `${button} bg-palm text-white hover:bg-palm-deep`;
export const quietButton = `${button} bg-mist text-ink hover:bg-highlight`;

export function PageHeading({
  title,
  text,
  back,
  children,
}: {
  title: ReactNode;
  text?: ReactNode;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="-ms-1.5 mb-1 inline-flex min-h-11 items-center gap-1 pe-3 text-ink-soft hover:text-ink">
            <ChevronLeft size={18} aria-hidden />
            {back.label}
          </Link>
        )}
        <h1 className="text-3xl leading-tight font-bold tracking-[-0.03em] text-balance break-words">{title}</h1>
        {text && <p className="mt-2 max-w-[62ch] text-pretty text-ink-soft">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

/** A titled group on white paper. */
export function Panel({ title, text, children, className = "" }: { title?: string; text?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 sm:p-6 ${className}`}>
      {title && <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>}
      {text && <p className="mt-1 max-w-[62ch] text-[0.9375rem] text-pretty text-ink-soft">{text}</p>}
      <div className={title ? "mt-5" : ""}>{children}</div>
    </section>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block font-medium">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint && <span className="mt-1.5 block text-sm text-pretty text-ink-soft">{hint}</span>}
    </label>
  );
}

export function Select({
  options,
  ...props
}: { options: readonly { id: string; label: string }[] } & ComponentProps<"select">) {
  return (
    <select {...props} className={`${inputClass} cursor-pointer`}>
      {options.map(({ id, label }) => (
        <option key={id} value={id}>
          {label}
        </option>
      ))}
    </select>
  );
}

const TONES: Record<string, string> = {
  new: "bg-ink text-white",
  contacted: "bg-[#dcedf8] text-[#1d4a68]",
  quoted: "bg-[#fdebc8] text-[#6b4700]",
  sent: "bg-[#fdebc8] text-[#6b4700]",
  won: "bg-highlight text-palm-deep",
  accepted: "bg-highlight text-palm-deep",
  published: "bg-highlight text-palm-deep",
  lost: "bg-ink/8 text-ink-soft",
  declined: "bg-ink/8 text-ink-soft",
  draft: "bg-ink/8 text-ink-soft",
};

export function Status({ id, label }: { id: string; label: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${TONES[id]}`}>
      {label}
    </span>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/20 px-6 py-12 text-center">
      <p className="mx-auto max-w-[46ch] text-pretty text-ink-soft">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
