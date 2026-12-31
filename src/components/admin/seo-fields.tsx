"use client";

import { useState } from "react";
import { fill, type SiteData } from "@/lib/site";
import { Field, inputClass } from "./ui";

/** Title and description, with a picture of the Google result. */
export function SeoFields({
  title: firstTitle,
  description: firstDescription,
  address,
  site,
  fallbackTitle = "",
  fallbackDescription = "",
}: {
  title: string;
  description: string;
  address: string;
  site: SiteData;
  /** Used when a field is left empty. Without these, both fields must be filled in. */
  fallbackTitle?: string;
  fallbackDescription?: string;
}) {
  const [title, setTitle] = useState(firstTitle);
  const [description, setDescription] = useState(firstDescription);
  const shownTitle = fill(title || fallbackTitle, site);
  const shownDescription = fill(description || fallbackDescription, site);
  const count = (length: number, best: number) =>
    `${length} characters. ${length > best ? `Google may cut it after about ${best}.` : `Up to about ${best} fits.`}`;

  return (
    <div className="space-y-5">
      <Field label="Title" hint={count(shownTitle.length, 60)}>
        <input name="seo_title" maxLength={200} value={title} placeholder={fallbackTitle} onChange={(event) => setTitle(event.target.value)} className={inputClass} />
      </Field>
      <Field label="Description" hint={count(shownDescription.length, 155)}>
        <textarea name="seo_description" rows={3} maxLength={400} value={description} placeholder={fallbackDescription} onChange={(event) => setDescription(event.target.value)} className={inputClass} />
      </Field>
      <div>
        <p className="mb-1.5 font-medium">On Google</p>
        <div className="max-w-xl rounded-xl border border-line px-4 py-3.5 font-[Arial,sans-serif]">
          <p className="truncate text-sm text-[#4d5156]">familyvisauae.ae{address === "/" ? "" : address}</p>
          <p className="mt-1 truncate text-xl leading-snug text-[#1a0dab]">{shownTitle || "Title"}</p>
          <p className="mt-0.5 line-clamp-2 text-sm leading-normal text-[#4d5156]">{shownDescription || "Description"}</p>
        </div>
      </div>
    </div>
  );
}
