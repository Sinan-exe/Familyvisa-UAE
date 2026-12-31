import type { Metadata } from "next";
import Script from "next/script";
import { SiteDataProvider } from "@/components/site-data-provider";
import { getSeoSettings, getSiteData } from "@/lib/site-data";

// The admin panel refreshes pages as soon as something is saved. This is the safety net.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { google_verification, bing_verification } = await getSeoSettings();
  return {
    verification: {
      google: google_verification || undefined,
      other: bing_verification ? { "msvalidate.01": bing_verification } : undefined,
    },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [data, { analytics_id }] = await Promise.all([getSiteData(), getSeoSettings()]);
  return (
    <SiteDataProvider value={data}>
      {children}
      {/* The database only accepts an ID like G-ABC123, so it's safe to write into a script. */}
      {analytics_id && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${analytics_id}`} />
          <Script id="google-analytics">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${analytics_id}");`}
          </Script>
        </>
      )}
    </SiteDataProvider>
  );
}
