import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Enquiry } from "@/components/enquiry/enquiry";
import { DocumentCheck } from "@/components/sections/document-check";
import { formatAed, receiptFor, totalOf, type Trip } from "@/components/sections/fees";
import { Renewal } from "@/components/sections/renewal";
import { WhatIf } from "@/components/sections/what-if";
import { CertificateStamps } from "@/components/visa/certificate-stamps";
import { Mark } from "@/components/visa/mark";
import { OtherVisas } from "@/components/visa/other-visas";
import { StepsAndCost, type Step } from "@/components/visa/steps-and-cost";
import { VisaHero } from "@/components/visa/visa-hero";
import { VisaKind, When } from "@/components/visa/visa-kind";
import { getPage, getSiteData, pageMetadata } from "@/lib/site-data";

const TRIP: Trip = {
  family: { spouse: 1, under18: 0, over18: 0, parents: 0 },
  kind: "new",
  inside: false,
  hasFile: false,
};

const RENEWAL: Trip = { ...TRIP, kind: "renewal" };

const STEPS: Step[] = [
  {
    title: "Get your marriage certificate stamped and translated",
    text: "This is the slowest part, so start here. If it’s already done, skip to step 2.",
    time: "About 2 weeks",
  },
  {
    title: "We open your family file and apply for the entry permit",
    text: "The permit is what lets your spouse fly in to live here, not just to visit.",
    time: "About 2 weeks",
  },
  {
    title: "Your spouse flies in",
    text: "Already here on a visit visa? They can switch without leaving the country.",
    time: "Within 60 days of getting the permit",
  },
  {
    title: "They take the medical test and give fingerprints",
    text: "A blood test and a chest X-ray. We book it and tell you where to go.",
    time: "One morning",
  },
  {
    title: "The Emirates ID and residence visa are issued",
    text: "They can now live here, open a bank account and rent a home.",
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
    title: "The new Emirates ID and visa are issued",
    text: "Nobody has to leave the UAE.",
    time: "3 to 5 working days",
  },
];

export const generateMetadata = () => pageMetadata("/spouse-visa");

export default async function SpouseVisa() {
  const [page, { fees, info }] = await Promise.all([getPage("/spouse-visa"), getSiteData()]);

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
                    You need a salary of <Mark>AED {formatAed(info.salary)}</Mark> a month and a{" "}
                    <Mark>stamped marriage certificate</Mark>. It takes <Mark>about 4 weeks</Mark> before
                    they can fly, and the fees are{" "}
                    <Mark>AED {formatAed(totalOf(receiptFor(TRIP, fees)))}</Mark>.
                  </>
                ),
                note: page.note ?? "",
                message: "Hello! I’d like to bring my spouse to the UAE. Can you check if I qualify?",
                action: "Check if I qualify",
              },
              renewal: {
                title: page.renewal_headline ?? "",
                answer: (
                  <>
                    You can start <Mark>30 days before</Mark> it runs out. It takes{" "}
                    <Mark>3 to 5 working days</Mark>, and the fees are{" "}
                    <Mark>AED {formatAed(totalOf(receiptFor(RENEWAL, fees)))}</Mark>.
                  </>
                ),
                note: page.renewal_note ?? "",
                message: "Hello! I’d like to renew my spouse’s visa. What do you need from me?",
                action: "Start my renewal",
              },
            }}
            tint="#fbdcd3"
            sticker="/stickers/newlyweds.webp"
            prop="/stickers/plane.webp"
          />
          <When kind="new">
            <CertificateStamps />
            <StepsAndCost
              steps={STEPS}
              receiptTitle="Your spouse, coming from outside the UAE"
              trip={TRIP}
              others={[
                { label: "Already here on a visit visa", trip: { ...TRIP, inside: true } },
                { label: "You’ve sponsored family before", trip: { ...TRIP, hasFile: true } },
                { label: "Renewing after 2 years", trip: RENEWAL },
              ]}
              note="For a 2-year visa. Stamps, translation and health insurance are extra."
            />
            <DocumentCheck only="spouse" />
            <WhatIf cases={page.faqs} />
          </When>
          <When kind="renewal">
            <Renewal whose="spouse’s" sticker="/stickers/couple.webp" />
            <StepsAndCost
              steps={RENEWAL_STEPS}
              receiptTitle="Your spouse, renewing for 2 more years"
              trip={RENEWAL}
              others={[]}
              note="For a 2-year visa. Health insurance is extra."
            />
            <DocumentCheck only="spouse" renewing />
            <WhatIf cases={page.renewal_faqs} />
          </When>
          <Enquiry who="spouse" />
        </VisaKind>
        <OtherVisas
          current="spouse"
          message="Hello! I’d like to bring my spouse and other family to the UAE. Can you check if I qualify?"
        />
      </main>
      <SiteFooter />
    </>
  );
}
