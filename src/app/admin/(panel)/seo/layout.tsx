import { SeoTabs } from "@/components/admin/seo-tabs";
import { PageHeading } from "@/components/admin/ui";

export default function SeoLayout({ children }: LayoutProps<"/admin/seo">) {
  return (
    <div className="max-w-4xl">
      <PageHeading title="SEO" text="Everything that helps people find the website on Google." />
      <SeoTabs />
      {children}
    </div>
  );
}
