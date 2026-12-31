import { SiteDataProvider } from "@/components/site-data-provider";
import { getSiteData } from "@/lib/site-data";

// The admin panel refreshes pages as soon as something is saved. This is the safety net.
export const revalidate = 3600;

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteDataProvider value={await getSiteData()}>{children}</SiteDataProvider>;
}
