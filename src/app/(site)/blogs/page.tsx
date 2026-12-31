import Image from "next/image";
import Link from "next/link";
import { PostCard } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPage, getPosts, pageMetadata } from "@/lib/site-data";
import { VISA_CARDS } from "@/lib/visa-cards";

export const generateMetadata = () => pageMetadata("/blogs");

export default async function Blogs() {
  const [page, [latest, ...older]] = await Promise.all([getPage("/blogs"), getPosts()]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section aria-labelledby="blog-title" className="relative px-5 pt-8 sm:pt-12">
          <div
            aria-hidden
            className="absolute inset-x-0 -top-24 bottom-0 -z-10 rounded-b-[2rem] bg-[#d3eddb] sm:rounded-b-[3.5rem]"
          />
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 max-sm:flex-col max-sm:items-start">
            <div className="pt-4 sm:pb-20">
              <h1
                id="blog-title"
                className="max-w-[13ch] text-[clamp(2.5rem,7vw,5rem)] leading-none font-bold tracking-[-0.045em] text-balance"
              >
                {page.headline}
              </h1>
              <p className="mt-5 max-w-[34ch] text-[clamp(1.125rem,2vw,1.375rem)] leading-relaxed text-pretty text-ink-soft">
                {page.note}
              </p>
            </div>
            <div aria-hidden className="relative w-52 shrink-0 translate-y-5 max-sm:self-center sm:w-72 lg:w-88">
              <Image
                src="/stickers/holding-birth-certificate.webp"
                alt=""
                width={704}
                height={704}
                preload
                className="sticker sticker-in h-auto!"
              />
              <Image
                src="/stickers/passport.webp"
                alt=""
                width={224}
                height={224}
                className="sticker sticker-in absolute -top-2 -left-12 size-20! -rotate-12 sm:-left-20 sm:size-28!"
              />
            </div>
          </div>
        </section>

        <div className="mx-auto w-[calc(100%-2.5rem)] max-w-6xl pt-16 pb-24 sm:pt-20 sm:pb-28">
          {latest ? (
            <>
              <PostCard post={latest} large />
              {older.length > 0 && (
                <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {older.map((post) => (
                    <li key={post.id}>
                      <PostCard post={post} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-lg text-ink-soft">
              The first articles are on their way. Until then, start with these.
            </p>
          )}

          <section aria-labelledby="visas-title" className={latest ? "mt-20 sm:mt-28" : "mt-10"}>
            <h2
              id="visas-title"
              className="text-[clamp(1.875rem,4vw,3rem)] leading-[1.1] font-bold tracking-[-0.035em] text-balance"
            >
              Who are you bringing?
            </h2>
            <p className="mt-3 text-[1.0625rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">
              Each page has the rules, documents, steps and cost for one visa.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {VISA_CARDS.map(({ title, text, href, sticker, tint }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex h-full items-center gap-4 overflow-hidden rounded-[1.75rem] p-5 sm:flex-col sm:items-start sm:gap-0 sm:p-7 sm:pb-0"
                    style={{ background: tint }}
                  >
                    <span className="flex-1">
                      <span className="block text-xl font-bold tracking-[-0.02em] decoration-2 underline-offset-4 group-hover:underline">
                        {title}
                      </span>
                      <span className="mt-1.5 block leading-relaxed text-pretty text-ink-soft">{text}</span>
                    </span>
                    <Image
                      src={sticker}
                      alt=""
                      width={384}
                      height={384}
                      className="sticker size-24! shrink-0 transition-transform duration-200 ease-out sm:mt-4 sm:size-44! sm:translate-y-4 sm:self-end sm:motion-safe:group-hover:translate-y-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
