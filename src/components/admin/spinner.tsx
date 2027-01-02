"use client";

import { useLinkStatus } from "next/link";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import { useFormStatus } from "react-dom";
import { quietButton } from "./ui";

/** Turns while something saves or loads. The words next to it say what is happening. */
export function Spinner({ size = 18 }: { size?: number }) {
  return <LoaderCircle size={size} aria-hidden className="shrink-0 animate-spin motion-reduce:[animation-duration:3s]" />;
}

/** An icon inside a link that becomes a spinner until the next page opens. */
export function LinkIcon({ icon: Icon }: { icon: LucideIcon }) {
  return useLinkStatus().pending ? <Spinner /> : <Icon size={18} aria-hidden />;
}

/** For links without an icon. It sits on top of the text, so nothing moves. */
export function LinkSpinner() {
  return useLinkStatus().pending ? (
    <span className="absolute inset-0 flex items-center justify-center rounded-[inherit] bg-mist text-ink">
      <Spinner />
    </span>
  ) : null;
}

/** The button of a search form. */
export function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={`${quietButton} relative`}>
      Search
      {pending && (
        <span className="absolute inset-0 flex items-center justify-center rounded-[inherit] bg-mist">
          <Spinner />
        </span>
      )}
    </button>
  );
}
