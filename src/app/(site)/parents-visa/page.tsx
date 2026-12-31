import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Enquiry } from "@/components/enquiry/enquiry";
import { DocumentCheck } from "@/components/sections/document-check";
import { formatAed, receiptFor, totalOf, type Trip } from "@/components/sections/fees";
import { Renewal } from "@/components/sections/renewal";
import { WhatIf } from "@/components/sections/what-if";
import { Mark } from "@/components/visa/mark";
import { OtherVisas } from "@/components/visa/other-visas";
import { ParentsHouse } from "@/components/visa/parents-house";
import { StepsAndCost, type Step } from "@/components/visa/steps-and-cost";
import { VisaHero } from "@/components/visa/visa-hero";
import { VisaKind, When } from "@/components/visa/visa-kind";
import { fill } from "@/lib/site";
import { getPage, getSiteData, pageMetadata } from "@/lib/site-data";

const NOBODY = { spouse: 0, under18: 0, over18: 0, parents: 0 };
const TRIP: Trip = { family: { ...NOBODY, parents: 2 }, kind: "new", inside: false, hasFile: false };

const RENEWAL: Trip = { ...TRIP, kind: "renewal" };

const STEPS: Step[] = [
  {
    title: "Get your own birth certificate stamped and translated",
    text: "Yours, not theirs. It has their names on it, so it proves they’re your parents.",
    time: "About 2 weeks",
  },
  {
    title: "We send your case to immigration",
    text: "They look at your salary, your home, your last 3 months of bank statements and how you support your parents.",
    time: "About 2 weeks",
  },
  {
    title: "You pay the deposit",
    text: "AED {deposit} for each request in Dubai. It’s held by immigration and isn’t part of our fee.",
    time: "When immigration asks for it",
  },
  {
    title: "Your parents fly in and take the medical test",
    text: "A blood test and a chest X-ray. We book it and tell you where to go.",
    time: "Within 60 days of getting the permit",
  },
  {
    title: "The Emirates IDs and residence visas are issued",
    text: "They last one year. Renewals open 30 days before they run out.",
    time: "Finish within 60 days of landing",
  },
];

const RENEWAL_STEPS: Step[] = [
  {
    title: "Send us photos of the papers",
    text: "The checklist below shows which ones. We check them before you pay anything.",
    time: "From 30 days before it runs out",
  },
  {
    title: "They take the medical test",
    text: "A new one each time, even if the last one was clear. We book it and tell you where to go.",
    time: "One morning",
  },
  {
    title: "The new Emirates IDs and visas are issued",
    text: "Nobody has to leave the UAE.",
    time: "3 to 5 working days",
  },
];

export const generateMetadata = () => pageMetadata("/parents-visa");

export default async function ParentsVisa() {
  const [page, { fees, info }] = await Promise.all([getPage("/parents-visa"), getSiteData()]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <VisaKind>
          <VisaHero
            copy={{
              new: {
                title: page.headline ?? "",
                answer: (
                  <>
                    You need a salary of <Mark>AED {formatAed(info.salary_parents)}</Mark> a month and a{" "}
                    <Mark>two-bedroom home</Mark>. For both parents, the fees are about{" "}
                    <Mark>AED {formatAed(totalOf(receiptFor(TRIP, fees)))}</Mark> plus a{" "}
                    <Mark>AED {formatAed(info.deposit)} deposit</Mark>.
                  </>
                ),
                note: page.note ?? "",
                message: "Hello! I’d like to bring my parents to the UAE. Can you check if I qualify?",
                action: "Check if I qualify",
              },
              renewal: {
                title: page.renewal_headline ?? "",
                answer: (
                  <>
                    You can start <Mark>30 days before</Mark> it runs out. It takes{" "}
                    <Mark>3 to 5 working days</Mark>, and the fees are{" "}
                    <Mark>AED {formatAed(totalOf(receiptFor(RENEWAL, fees)))}</Mark> for both parents.
                  </>
                ),
                note: page.renewal_note ?? "",
                message: "Hello! I’d like to renew my parents’ visa. What do you need from me?",
                action: "Start my renewal",
              },
            }}
            tint="#fbe3bd"
            sticker="/stickers/elderly-parents.webp"
            prop="/stickers/home.webp"
          />
          <When kind="new">
            <ParentsHouse />
            <StepsAndCost
              steps={STEPS.map((step) => ({ ...step, text: fill(step.text, { fees, info }) }))}
              receiptTitle="Both parents, coming from outside the UAE"
              trip={TRIP}
              others={[
                { label: "Both, already here on a visit visa", trip: { ...TRIP, inside: true } },
                { label: "You’ve sponsored family before", trip: { ...TRIP, hasFile: true } },
                { label: "One parent", trip: { ...TRIP, family: { ...NOBODY, parents: 1 } } },
              ]}
              note={`An estimate, because parents’ visas are priced case by case. The AED ${formatAed(info.deposit)} deposit, stamps, translation and health insurance are extra.`}
            />
            <DocumentCheck only="parents" />
            <WhatIf cases={page.faqs} />
          </When>
          <When kind="renewal">
            <Renewal whose="parents’" sticker="/stickers/elderly-parents.webp" />
            <StepsAndCost
              steps={RENEWAL_STEPS}
              receiptTitle="Both parents, renewing"
              trip={RENEWAL}
              others={[
                          { label: "One parent", trip: { ...RENEWAL, family: { ...NOBODY, parents: 1 } } },
                        ]}
              note="An estimate, because parents’ visas are priced case by case. Health insurance is extra."
            />
            <DocumentCheck only="parents" renewing />
            <WhatIf cases={page.renewal_faqs} />
          </When>
          <Enquiry who="parents" />
        </VisaKind>
        <OtherVisas
          current="parents"
          message="Hello! I’d like to bring my parents and other family to the UAE. Can you check if I qualify?"
        />
      </main>
      <SiteFooter />
    </>
  );
}
