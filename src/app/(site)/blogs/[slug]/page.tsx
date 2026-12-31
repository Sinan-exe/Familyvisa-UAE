import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PostBody } from "@/components/post-body";
import { PostCard, PostCover } from "@/components/post-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { formatDate } from "@/lib/dates";
import { getPost, getPosts, getRedirect } from "@/lib/site-data";

export const generateStaticParams = async () => (await getPosts()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const title = post.seo_title ?? post.title;
  const description = post.seo_description ?? post.excerpt;
  const url = `/blogs/${post.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: "familyvisauae.ae",
      publishedTime: post.published_at,
      images: post.cover_url ? [post.cover_url] : undefined,
    },
  };
}

export default async function Article({ params }: PageProps<"/blogs/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    const target = await getRedirect(`/blogs/${slug}`);
    if (target) permanentRedirect(target);
    notFound();
  }
  const others = (await getPosts()).filter(({ id }) => id !== post.id).slice(0, 3);
  const minutes = Math.max(1, Math.round(post.body.split(/\s+/).length / 200));

  return (
    <>
      <SiteHeader />
      <main className="flex-1 pt-10 pb-24 sm:pt-16">
        <article>
          {/* A cover picture carries the title itself, so the heading is only for search engines and screen readers. */}
          <header className={`mx-auto w-[calc(100%-2.5rem)] ${post.cover_url ? "max-w-[60rem]" : "max-w-[44rem]"}`}>
            <div className="flex flex-wrap items-center justify-between gap-x-6 text-ink-soft">
              <Link href="/blogs" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-ink hover:underline">
                All articles
              </Link>
              <p className="flex gap-x-5">
                <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                <span>{minutes} min read</span>
              </p>
            </div>
            <h1
              className={
                post.cover_url
                  ? "sr-only"
                  : "mt-3 text-[clamp(2rem,5vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance"
              }
            >
              {post.title}
            </h1>
            <PostCover
              post={post}
              preload
              sizes={post.cover_url ? "(min-width: 1024px) 60rem, 92vw" : "(min-width: 768px) 44rem, 92vw"}
              className={`rounded-[1.75rem] ${post.cover_url ? "mt-3" : "mt-8"}`}
            />
          </header>
          <div className="mt-10">
            <PostBody>{post.body}</PostBody>
          </div>
          <div className="mx-auto mt-16 w-[calc(100%-2.5rem)] max-w-3xl rounded-[1.75rem] bg-white p-7 shadow-(--shadow-panel) sm:p-9">
            <p className="text-xl font-bold tracking-[-0.02em]">Have a question about this?</p>
            <p className="mt-1 mb-5 text-ink-soft">Tell us your situation and we’ll say what you need.</p>
            <WhatsAppButton message={`Hello! I read “${post.title}” on your website and have a question.`}>
              Ask on WhatsApp
            </WhatsAppButton>
          </div>
        </article>
        {others.length > 0 && (
          <section aria-labelledby="more-title" className="mx-auto mt-20 w-[calc(100%-2.5rem)] max-w-6xl sm:mt-28">
            <h2 id="more-title" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold tracking-[-0.03em]">
              Keep reading
            </h2>
            <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <li key={other.id}>
                  <PostCard post={other} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
