import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ArrivalPlanner } from "@/components/sections/arrival-planner";
import { Closing } from "@/components/sections/closing";
import { CostReceipt } from "@/components/sections/cost-receipt";
import { DocumentCheck } from "@/components/sections/document-check";
import { Hero } from "@/components/sections/hero";
import { Renewal } from "@/components/sections/renewal";
import { Reviews } from "@/components/sections/reviews";
import { WhatIf } from "@/components/sections/what-if";
import { WhoDoesWhat } from "@/components/sections/who-does-what";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <ArrivalPlanner />
        <CostReceipt />
        <DocumentCheck />
        <WhoDoesWhat />
        <Reviews />
        <Renewal />
        <WhatIf />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
