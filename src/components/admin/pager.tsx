import Link from "next/link";
import { LinkSpinner } from "./spinner";
import { quietButton } from "./ui";

export function withParams(base: string, params: Record<string, string | undefined>) {
  const search = new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => !!entry[1]));
  return search.size ? `${base}?${search}` : base;
}

export function Pager({ base, params, page, pages }: { base: string; params: Record<string, string | undefined>; page: number; pages: number }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-4">
      <p className="text-ink-soft tabular-nums">
        Page {page} of {pages}
      </p>
      <div className="flex gap-2">
        {page > 1 && <Link href={withParams(base, { ...params, page: String(page - 1) })} className={`${quietButton} relative`}>Newer<LinkSpinner /></Link>}
        {page < pages && <Link href={withParams(base, { ...params, page: String(page + 1) })} className={`${quietButton} relative`}>Older<LinkSpinner /></Link>}
      </div>
    </nav>
  );
}
