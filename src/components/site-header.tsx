import { SiteNav } from "@/components/site-nav";
import { GENERAL_QUESTION, whatsappLink } from "@/lib/site";
import { getSiteData } from "@/lib/site-data";

export async function SiteHeader() {
  const { info } = await getSiteData();
  return <SiteNav whatsapp={whatsappLink(info.whatsapp, GENERAL_QUESTION)} />;
}
