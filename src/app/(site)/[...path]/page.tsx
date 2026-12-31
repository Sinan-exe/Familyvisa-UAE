import { notFound, permanentRedirect } from "next/navigation";
import { cleanPath } from "@/lib/site";
import { getRedirect } from "@/lib/site-data";

/** Any address that isn't a page. Old ones lead to their new page, the rest are not found. */
export default async function OldAddress({ params }: PageProps<"/[...path]">) {
  const path = cleanPath((await params).path.join("/"));
  const target = path && (await getRedirect(path));
  if (target) permanentRedirect(target);
  notFound();
}
