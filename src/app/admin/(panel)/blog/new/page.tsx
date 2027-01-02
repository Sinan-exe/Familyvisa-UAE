import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { PostEditor } from "@/components/admin/post-editor";
import { PageHeading } from "@/components/admin/ui";
import { savePost } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { getSiteData } from "@/lib/site-data";

export const metadata: Metadata = { title: "Write an article" };

export default async function NewPost() {
  await requireStaff("website");
  return (
    <div className="max-w-3xl">
      <PageHeading title="Write an article" back={{ href: "/admin/blog", label: "Blog" }} />
      <AdminForm action={savePost} submit="Save article" sticky>
        <PostEditor site={await getSiteData()} />
      </AdminForm>
    </div>
  );
}
