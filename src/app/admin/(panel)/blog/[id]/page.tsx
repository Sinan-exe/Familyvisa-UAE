import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { PostEditor, type PostDraft } from "@/components/admin/post-editor";
import { PageHeading, quietButton } from "@/components/admin/ui";
import { deletePost, savePost } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Edit article" };

export default async function EditPost({ params }: PageProps<"/admin/blog/[id]">) {
  const { supabase } = await requireStaff("website");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();
  const [{ data: post }, site] = await Promise.all([
    supabase.from("posts").select("*").eq("id", id).maybeSingle<PostDraft>().throwOnError(),
    getSiteData(),
  ]);
  if (!post) notFound();

  return (
    <div className="max-w-3xl">
      <PageHeading title="Edit article" back={{ href: "/admin/blog", label: "Blog" }}>
        {post.status === "published" && (
          <a href={`/blogs/${post.slug}`} target="_blank" rel="noopener" className={quietButton}>
            <ExternalLink size={18} aria-hidden />
            Open article
          </a>
        )}
      </PageHeading>
      <AdminForm action={savePost} submit="Save article" sticky>
        <PostEditor post={post} site={site} />
      </AdminForm>
      <div className="mt-6">
        <DeleteButton action={deletePost} id={id} label="Delete article" />
      </div>
    </div>
  );
}
