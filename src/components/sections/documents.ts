import type { MemberId } from "./hero-data";

export type Doc = { id: string; label: string; note: string };

// From the document lists on familyvisauae.ae and arabfirst.ae.
const YOURS: Doc[] = [
  { id: "own-passport", label: "Your passport", note: "A clear copy of the photo page." },
  { id: "own-id", label: "Your Emirates ID", note: "Front and back." },
  { id: "salary", label: "Labour contract or salary certificate", note: "It shows you earn enough to sponsor." },
];

const TENANCY: Doc = {
  id: "tenancy",
  label: "Tenancy contract (Ejari)",
  note: "Not always asked for. We’ll tell you if you need it.",
};

const passport = (whose: string): Doc => ({
  id: "passport",
  label: `${whose} passport`,
  note: "It must be valid for at least 6 more months.",
});

const PHOTO: Doc = { id: "photo", label: "A recent photo", note: "Passport size, on a white background." };

type DocLists = Record<MemberId, { yours: Doc[]; theirs: Doc[] }>;

export const DOCUMENTS: DocLists = {
  spouse: {
    yours: [...YOURS, TENANCY],
    theirs: [
      passport("Their"),
      PHOTO,
      {
        id: "marriage",
        label: "Attested marriage certificate",
        note: "Stamped where you married, then by the UAE foreign ministry (MOFA).",
      },
    ],
  },
  children: {
    yours: [...YOURS, TENANCY],
    theirs: [
      passport("Each child’s"),
      PHOTO,
      {
        id: "birth",
        label: "Attested birth certificate",
        note: "One for each child, stamped where they were born, then by the UAE foreign ministry (MOFA).",
      },
      { id: "study", label: "Proof of study", note: "Only for sons aged 18 to 25." },
    ],
  },
  parents: {
    yours: [
      ...YOURS,
      { id: "bank", label: "Bank statements", note: "For the last 3 months." },
      {
        id: "tenancy-two",
        label: "Tenancy contract for two bedrooms",
        note: "In your name, and registered with Ejari if you live in Dubai.",
      },
    ],
    theirs: [
      passport("Each parent’s"),
      PHOTO,
      {
        id: "own-birth",
        label: "Your attested birth certificate",
        note: "It proves they are your parents.",
      },
      { id: "dependency", label: "Proof they depend on you", note: "For example, records of money you send them." },
    ],
  },
};

const theirId = (whose: string): Doc => ({
  id: "their-id",
  label: `${whose} Emirates ID`,
  note: "Front and back, even if it has expired.",
});

// Certificates were checked for the first visa, so renewals leave them out.
// Confirm these lists with the team before launch.
export const RENEWAL_DOCUMENTS: DocLists = {
  spouse: {
    yours: [...YOURS, TENANCY],
    theirs: [passport("Their"), theirId("Their"), PHOTO],
  },
  children: {
    yours: [...YOURS, TENANCY],
    theirs: [
      passport("Each child’s"),
      theirId("Each child’s"),
      PHOTO,
      { id: "study", label: "Proof of study", note: "Only for sons aged 18 to 25." },
    ],
  },
  parents: {
    yours: DOCUMENTS.parents.yours,
    theirs: [
      passport("Each parent’s"),
      theirId("Each parent’s"),
      PHOTO,
      { id: "dependency", label: "Proof they depend on you", note: "For example, records of money you send them." },
    ],
  },
};
