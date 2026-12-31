import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostBody } from "@/components/post-body";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { formatDate } from "@/lib/dates";
import { getPost, getPosts } from "@/lib/site-data";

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
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-5 pt-10 pb-24 sm:pt-16">
        <article className="mx-auto max-w-[44rem]">
          <Link href="/blogs" className="inline-flex min-h-11 items-center text-ink-soft underline-offset-4 hover:text-ink hover:underline">
            All articles
          </Link>
          <h1 className="mt-2 text-[clamp(2rem,5vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance">{post.title}</h1>
          <time dateTime={post.published_at} className="mt-4 block text-ink-soft">
            {formatDate(post.published_at)}
          </time>
          {post.cover_url && (
            <Image
              src={post.cover_url}
              alt=""
              width={1408}
              height={792}
              preload
              sizes="(min-width: 768px) 44rem, 92vw"
              className="mt-8 aspect-video w-full rounded-2xl object-cover"
            />
          )}
          <div className="mt-10">
            <PostBody>{post.body}</PostBody>
          </div>
          <div className="mt-14 rounded-2xl bg-mist p-7">
            <p className="text-xl font-bold tracking-[-0.02em]">Have a question about this?</p>
            <p className="mt-1 mb-5 text-ink-soft">Tell us your situation and we’ll say what you need.</p>
            <WhatsAppButton message={`Hello! I read “${post.title}” on your website and have a question.`}>Ask on WhatsApp</WhatsAppButton>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
