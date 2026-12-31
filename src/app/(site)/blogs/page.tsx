import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { formatDate } from "@/lib/dates";
import { getPage, getPosts, pageMetadata } from "@/lib/site-data";

export const generateMetadata = () => pageMetadata("/blogs");

export default async function Blogs() {
  const [page, posts] = await Promise.all([getPage("/blogs"), getPosts()]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-12 pb-24 sm:pt-20">
        <h1 className="max-w-[18ch] text-[clamp(2.25rem,5.5vw,4rem)] leading-[1.05] font-bold tracking-[-0.035em] text-balance">
          {page.headline}
        </h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-pretty text-ink-soft">{page.note}</p>

        {posts.length === 0 && <p className="mt-14 text-lg">The first articles are on their way.</p>}
        <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map(({ id, slug, title, excerpt, cover_url, published_at }) => (
            <li key={id}>
              <Link href={`/blogs/${slug}`} className="group block rounded-2xl outline-offset-8">
                {cover_url && (
                  <Image
                    src={cover_url}
                    alt=""
                    width={720}
                    height={405}
                    sizes="(min-width: 1024px) 23rem, (min-width: 640px) 45vw, 90vw"
                    className="mb-5 aspect-video w-full rounded-2xl object-cover"
                  />
                )}
                <h2 className="text-xl leading-snug font-bold tracking-[-0.02em] text-balance group-hover:text-palm">{title}</h2>
                <p className="mt-2 leading-relaxed text-pretty text-ink-soft">{excerpt}</p>
                <time dateTime={published_at} className="mt-3 block text-sm text-ink-soft">
                  {formatDate(published_at)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
