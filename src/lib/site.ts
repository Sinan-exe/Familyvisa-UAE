export const VISA_PAGES = [
  { id: "spouse", label: "Spouse", href: "/spouse-visa" },
  { id: "children", label: "Children", href: "/children-visa" },
  { id: "parents", label: "Parents", href: "/parents-visa" },
] as const;

export const SITE_URL = "https://familyvisauae.ae";

export const COMPANY = { name: "Arab First Business Consultants", url: "https://arabfirst.ae/" };

export const GENERAL_QUESTION =
  "Hello! I would like to ask about a UAE family visa. Could you share the documents, processing time and fees?";

/** Prices in AED, by the ids in the fees table. */
export type Fees = {
  entryPermitOutside: number;
  entryPermitInside: number;
  changeStatus: number;
  medical: number;
  emiratesId: number;
  residence: number;
  familyFile: number;
  service: number;
};

/** Business details, by the ids in the settings table. */
export type Info = {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  map_url: string;
  salary: number;
  salary_housed: number;
  salary_parents: number;
  deposit: number;
  rating: number;
  review_count: number;
};

export type SiteData = { fees: Fees; info: Info };
export type Faq = { question: string; answer: string };

export type PageContent = {
  path: string;
  name: string;
  seo_title: string;
  seo_description: string;
  headline: string | null;
  note: string | null;
  renewal_headline: string | null;
  renewal_note: string | null;
  faqs: Faq[];
  renewal_faqs: Faq[];
};

export const formatAed = (amount: number) => amount.toLocaleString("en-US");

/** Opens WhatsApp to a number. Local UAE numbers get their country code. */
export function whatsappLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "971");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Figures the team can write into page text as {name}, so they always match the live ones. */
export const TOKENS: { token: string; label: string; value: (data: SiteData) => number }[] = [
  { token: "salary", label: "Salary for a spouse or children", value: ({ info }) => info.salary },
  { token: "salary_housed", label: "Salary with a home from the employer", value: ({ info }) => info.salary_housed },
  { token: "salary_parents", label: "Salary for parents", value: ({ info }) => info.salary_parents },
  { token: "deposit", label: "Deposit for parents", value: ({ info }) => info.deposit },
  { token: "service", label: "Our service charge", value: ({ fees }) => fees.service },
  {
    token: "switch_extra",
    label: "Extra cost of applying from inside the UAE",
    value: ({ fees }) => fees.entryPermitInside + fees.changeStatus - fees.entryPermitOutside,
  },
];

export function fill(text: string, data: SiteData) {
  return TOKENS.reduce(
    (filled, { token, value }) => filled.replaceAll(`{${token}}`, formatAed(value(data))),
    text,
  );
}

/** One spelling for an address on this site: "blogs/My%20Post/" and "/blogs/My Post" become the same. */
export function cleanPath(path: string) {
  try {
    const { pathname } = new URL(`${SITE_URL}/${decodeURI(path).replace(/^\/+/, "")}`);
    return pathname.replace(/\/+$/, "") || "/";
  } catch {
    return null;
  }
}
