import { Spinner } from "@/components/admin/spinner";

export default function Loading() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24 text-ink-soft">
      <Spinner size={24} />
      Loading…
    </div>
  );
}
