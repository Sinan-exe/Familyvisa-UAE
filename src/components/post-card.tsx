import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/dates";
import type { getPosts } from "@/lib/site-data";

type PostSummary = Awaited<ReturnType<typeof getPosts>>[number];

// Stands in when an article has no picture. The first match in the title wins.
const STAND_INS: [words: RegExp, sticker: string, tint: string][] = [
  [/\b(parents?|parents-in-law|mother|father)\b/i, "/stickers/elderly-parents.webp", "#fbe3bd"],
  [/\b(child|children|kids?|sons?|daughters?|bab(y|ies)|newborns?|birth)\b/i, "/stickers/children.webp", "#cfeaf8"],
  [/\b(spouse|wife|husband|marriage|married)\b/i, "/stickers/newlyweds.webp", "#fbdcd3"],
  [/\b(costs?|fees?|prices?|salary|deposit|aed)\b/i, "/stickers/money.webp", "#d5ecd9"],
  [/\b(home|house|tenancy|ejari|rent)\b/i, "/stickers/home.webp", "#fbe6cb"],
  [/\b(travel|fly|flight|arrival|dates?|entry)\b/i, "/stickers/plane.webp", "#cdeafa"],
];

export function PostCover({
  post,
  sizes,
  preload,
  className = "",
}: {
  post: Pick<PostSummary, "title" | "cover_url">;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  if (post.cover_url) {
    return (
      <Image
        src={post.cover_url}
        alt=""
        width={1408}
        height={792}
        sizes={sizes}
        preload={preload}
        className={`aspect-video w-full object-cover ${className}`}
      />
    );
  }
  const [, sticker, tint] = STAND_INS.find(([words]) => words.test(post.title)) ?? [
    null,
    "/stickers/passport.webp",
    "#dcefe0",
  ];
  return (
    <span
      className={`flex aspect-video w-full items-center justify-center overflow-hidden ${className}`}
      style={{ background: tint }}
    >
      <Image
        src={sticker}
        alt=""
        width={448}
        height={448}
        preload={preload}
        className="sticker h-[82%]! w-auto! transition-transform duration-300 ease-out motion-safe:group-hover:scale-105"
      />
    </span>
  );
}

export function PostCard({ post, large }: { post: PostSummary; large?: boolean }) {
  const { slug, title, excerpt, published_at } = post;
  return (
    <Link
      href={`/blogs/${slug}`}
      className={`group block h-full rounded-[2rem] bg-white p-2.5 shadow-(--shadow-panel) ${
        large ? "lg:grid lg:grid-cols-[1.35fr_1fr] lg:items-center" : ""
      }`}
    >
      <PostCover
        post={post}
        preload={large}
        sizes={large ? "(min-width: 1024px) 40rem, 92vw" : "(min-width: 1024px) 23rem, (min-width: 640px) 45vw, 92vw"}
        className="rounded-[1.4rem]"
      />
      <div className={`px-3.5 pt-5 pb-4 ${large ? "lg:px-10 lg:py-8" : ""}`}>
        <time dateTime={published_at} className="text-[0.9375rem] text-ink-soft">
          {formatDate(published_at)}
        </time>
        <h2
          className={`mt-2 font-bold text-balance decoration-2 underline-offset-4 group-hover:underline ${
            large
              ? "text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.15] tracking-[-0.03em]"
              : "text-xl leading-snug tracking-[-0.02em]"
          }`}
        >
          {title}
        </h2>
        {excerpt && (
          <span className={`mt-2.5 block leading-relaxed text-pretty text-ink-soft ${large ? "lg:text-lg" : ""}`}>
            {excerpt}
          </span>
        )}
      </div>
    </Link>
  );
}
