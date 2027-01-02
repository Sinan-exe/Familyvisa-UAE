"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Bold, Heading2, ImagePlus, Link2, List } from "lucide-react";
import { PostBody } from "@/components/post-body";
import { Segmented } from "@/components/segmented";
import { createClient } from "@/lib/supabase/client";
import type { SiteData } from "@/lib/site";
import { useAdminForm } from "./admin-form";
import { SeoFields } from "./seo-fields";
import { Spinner } from "./spinner";
import { Field, inputClass, Panel, quietButton, Select } from "./ui";

export type PostDraft = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string | null;
  seo_title: string | null;
  seo_description: string | null;
  status: "draft" | "published";
};

const PICTURES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

const toSlug = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 100)
    .replace(/^-|-$/g, "");

async function upload(file: File) {
  if (!PICTURES.includes(file.type)) throw new Error("Choose a JPG, PNG, WebP or AVIF picture.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose a picture smaller than 5 MB.");
  const bucket = createClient().storage.from("blog");
  const path = `${crypto.randomUUID()}.${file.type.split("/")[1].replace("jpeg", "jpg")}`;
  const { error } = await bucket.upload(path, file, { cacheControl: "31536000", contentType: file.type });
  if (error) {
    console.error(error);
    throw new Error("The picture didn’t upload. Check your connection and try again.");
  }
  return bucket.getPublicUrl(path).data.publicUrl;
}

function PictureButton({ children, onDone }: { children: string; onDone: (url: string) => void }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <label aria-busy={state.busy} className={`${quietButton} has-focus-visible:outline-2 has-focus-visible:outline-palm `}>
        {state.busy ? <Spinner /> : <ImagePlus size={18} aria-hidden />}
        {state.busy ? "Uploading…" : children}
        <input
          type="file"
          accept={PICTURES.join(",")}
          disabled={state.busy}
          className="sr-only"
          onChange={async (event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setState({ busy: true });
            try {
              onDone(await upload(file));
              setState({});
            } catch (error) {
              setState({ error: (error as Error).message });
            }
            input.value = "";
          }}
        />
      </label>
      <span role="alert" className="text-[0.9375rem] text-danger empty:hidden">
        {state.error}
      </span>
    </span>
  );
}

export function PostEditor({ post, site }: { post?: PostDraft; site: SiteData }) {
  const { touch } = useAdminForm();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [cover, setCover] = useState(post?.cover_url ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [view, setView] = useState<"write" | "preview">("write");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const address = slugEdited ? slug : toSlug(title);

  /** Puts Markdown around the selected words, or adds an example when nothing is selected. */
  const wrap = (before: string, after: string, example: string) => {
    const field = textarea.current;
    const start = field?.selectionStart ?? body.length;
    const end = field?.selectionEnd ?? body.length;
    const words = body.slice(start, end) || example;
    setBody(body.slice(0, start) + before + words + after + body.slice(end));
    touch();
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + before.length, start + before.length + words.length);
    });
  };

  const tool = "flex size-11 cursor-pointer items-center justify-center rounded-lg hover:bg-mist";

  return (
    <div className="space-y-6">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="cover_url" value={cover} />

      <Panel>
        <div className="space-y-5">
          <Field label="Title">
            <input name="title" required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} className={`${inputClass} text-xl font-semibold`} />
          </Field>
          <Field
            label="Web address"
            hint={post?.status === "published" ? "If you change this, the old address keeps working and leads here." : `familyvisauae.ae/blogs/${address}`}
          >
            <input
              name="slug"
              required
              maxLength={120}
              value={address}
              onChange={(event) => {
                setSlug(event.target.value);
                setSlugEdited(true);
              }}
              className={inputClass}
            />
          </Field>
          <Field label="Summary" hint="One or two sentences, shown in the list of articles.">
            <textarea name="excerpt" rows={2} maxLength={400} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} className={inputClass} />
          </Field>
          <div>
            <p className="font-medium">Cover picture</p>
            <p className="mb-2 text-[0.9375rem] text-ink-soft">
              Use one with the title written on it. The article page shows the picture in place of the title.
            </p>
            {cover && (
              <Image src={cover} alt="Cover picture" width={640} height={360} className="mb-3 aspect-video w-full max-w-sm rounded-xl object-cover" />
            )}
            <div className="flex flex-wrap gap-2">
              <PictureButton
                onDone={(url) => {
                  setCover(url);
                  touch();
                }}
              >
                {cover ? "Change picture" : "Upload a picture"}
              </PictureButton>
              {cover && (
                <button
                  type="button"
                  onClick={() => {
                    setCover("");
                    touch();
                  }}
                  className={quietButton}
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="Article">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <Segmented
            legend="Write or preview"
            name="view"
            options={[
              { id: "write", label: "Write" },
              { id: "preview", label: "Preview" },
            ]}
            value={view}
            onChange={setView}
          />
          {view === "write" && (
            <div className="flex flex-wrap items-center gap-1">
              <button type="button" className={tool} onClick={() => wrap("\n## ", "\n", "Heading")}>
                <Heading2 size={19} aria-hidden />
                <span className="sr-only">Heading</span>
              </button>
              <button type="button" className={tool} onClick={() => wrap("**", "**", "bold words")}>
                <Bold size={18} aria-hidden />
                <span className="sr-only">Bold</span>
              </button>
              <button type="button" className={tool} onClick={() => wrap("\n- ", "\n", "List item")}>
                <List size={19} aria-hidden />
                <span className="sr-only">List</span>
              </button>
              <button type="button" className={tool} onClick={() => wrap("[", "](https://)", "link text")}>
                <Link2 size={19} aria-hidden />
                <span className="sr-only">Link</span>
              </button>
              <PictureButton onDone={(url) => wrap("\n![", `](${url})\n`, "Describe the picture")}>Picture</PictureButton>
            </div>
          )}
        </div>
        <textarea
          ref={textarea}
          name="body"
          aria-label="Article"
          rows={20}
          maxLength={100_000}
          value={body}
          hidden={view !== "write"}
          onChange={(event) => setBody(event.target.value)}
          className={`${inputClass} leading-relaxed`}
        />
        {view === "preview" && (
          <div className="min-h-60 overflow-hidden rounded-lg border border-line py-6">
            {body.trim() ? <PostBody>{body}</PostBody> : <p className="px-5 text-ink-soft">Nothing written yet.</p>}
          </div>
        )}
      </Panel>

      <Panel title="How it looks on Google" text="Leave these empty to use the title and summary.">
        <SeoFields
          title={post?.seo_title ?? ""}
          description={post?.seo_description ?? ""}
          fallbackTitle={title}
          fallbackDescription={excerpt}
          address={`/blogs/${address}`}
          site={site}
        />
      </Panel>

      <Panel title="Who can see it">
        <div className="max-w-xs">
          <Select
            name="status"
            aria-label="Who can see it"
            defaultValue={post?.status ?? "draft"}
            options={[
              { id: "draft", label: "Draft, only your team" },
              { id: "published", label: "Published, everyone" },
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}
