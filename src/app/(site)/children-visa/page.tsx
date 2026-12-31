import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Enquiry } from "@/components/enquiry/enquiry";
import { DocumentCheck } from "@/components/sections/document-check";
import { formatAed, receiptFor, totalOf, type Trip } from "@/components/sections/fees";
import { Renewal } from "@/components/sections/renewal";
import { WhatIf } from "@/components/sections/what-if";
import { HeightChart } from "@/components/visa/height-chart";
import { Mark } from "@/components/visa/mark";
import { OtherVisas } from "@/components/visa/other-visas";
import { StepsAndCost, type Step } from "@/components/visa/steps-and-cost";
import { VisaHero } from "@/components/visa/visa-hero";
import { VisaKind, When } from "@/components/visa/visa-kind";
import { getPage, getSiteData, pageMetadata } from "@/lib/site-data";

const NOBODY = { spouse: 0, under18: 0, over18: 0, parents: 0 };
const TRIP: Trip = { family: { ...NOBODY, under18: 1 }, kind: "new", inside: false, hasFile: false };

const RENEWAL: Trip = { ...TRIP, kind: "renewal" };

const STEPS: Step[] = [
  {
    title: "Get the birth certificate stamped and translated",
    text: "One for each child. It’s stamped where they were born, then by the UAE foreign ministry.",
    time: "About 2 weeks",
  },
  {
    title: "We open your family file and apply for the entry permit",
    text: "Bringing your spouse too? We apply for everyone together and open the file once.",
    time: "About 2 weeks",
  },
  {
    title: "Your child flies in",
    text: "Already here on a visit visa? They can switch without leaving the country.",
    time: "Within 60 days of getting the permit",
  },
  {
    title: "Medical test, only if they’re 18 or over",
    text: "Younger children skip this step completely.",
    time: "One morning",
  },
  {
    title: "The Emirates ID and residence visa are issued",
    text: "Schools ask for both, so tell us your start date and we’ll plan around it.",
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
    title: "Medical test, only if they’re 18 or over",
    text: "If they’ve turned 18 since the last visa, this will be their first one.",
    time: "One morning",
  },
  {
    title: "The new Emirates ID and visa are issued",
    text: "Nobody has to leave the UAE.",
    time: "3 to 5 working days",
  },
];

export const generateMetadata = () => pageMetadata("/children-visa");

export default async function ChildrenVisa() {
  const [page, { fees, info }] = await Promise.all([getPage("/children-visa"), getSiteData()]);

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
                    <Mark>stamped birth certificate</Mark> for each child. It takes{" "}
                    <Mark>about 4 weeks</Mark>, and the fees are{" "}
                    <Mark>AED {formatAed(totalOf(receiptFor(TRIP, fees)))}</Mark> for the first child.
                  </>
                ),
                note: page.note ?? "",
                message: "Hello! I’d like to bring my children to the UAE. Can you check if I qualify?",
                action: "Check if I qualify",
              },
              renewal: {
                title: page.renewal_headline ?? "",
                answer: (
                  <>
                    You can start <Mark>30 days before</Mark> it runs out. It takes{" "}
                    <Mark>3 to 5 working days</Mark>, and the fees are{" "}
                    <Mark>AED {formatAed(totalOf(receiptFor(RENEWAL, fees)))}</Mark> for one child.
                  </>
                ),
                note: page.renewal_note ?? "",
                message: "Hello! I’d like to renew my child’s visa. What do you need from me?",
                action: "Start my renewal",
              },
            }}
            tint="#cfeaf8"
            sticker="/stickers/children.webp"
            prop="/stickers/birth-certificate.webp"
          />
          <When kind="new">
            <HeightChart />
            <StepsAndCost
              steps={STEPS}
              receiptTitle="One child under 18, coming from outside the UAE"
              trip={TRIP}
              others={[
                { label: "Two children under 18", trip: { ...TRIP, family: { ...NOBODY, under18: 2 } } },
                { label: "One child, 18 or over", trip: { ...TRIP, family: { ...NOBODY, over18: 1 } } },
                { label: "One child, already here on a visit visa", trip: { ...TRIP, inside: true } },
              ]}
              note="For a 2-year visa. Stamps, translation and health insurance are extra."
            />
            <DocumentCheck only="children" />
            <WhatIf cases={page.faqs} />
          </When>
          <When kind="renewal">
            <Renewal whose="child’s" sticker="/stickers/father-daughter.webp" />
            <HeightChart renewing />
            <StepsAndCost
              steps={RENEWAL_STEPS}
              receiptTitle="One child under 18, renewing for 2 more years"
              trip={RENEWAL}
              others={[
                          { label: "Two children under 18", trip: { ...RENEWAL, family: { ...NOBODY, under18: 2 } } },
                          { label: "One child, 18 or over", trip: { ...RENEWAL, family: { ...NOBODY, over18: 1 } } },
                        ]}
              note="For a 2-year visa. Health insurance is extra."
            />
            <DocumentCheck only="children" renewing />
            <WhatIf cases={page.renewal_faqs} />
          </When>
          <Enquiry who="children" />
        </VisaKind>
        <OtherVisas
          current="children"
          message="Hello! I’d like to bring my children and other family to the UAE. Can you check if I qualify?"
        />
      </main>
      <SiteFooter />
    </>
  );
}
