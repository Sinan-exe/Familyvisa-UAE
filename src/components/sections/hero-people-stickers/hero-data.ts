export type MemberId = "spouse" | "children" | "parents";

export type Member = {
  id: MemberId;
  /** Completes "Bring your … to the UAE." */
  label: string;
  /** Shown next to the label in the headline. */
  labelSticker: string;
  /** The large sticker in the middle of the row. */
  sticker: string;
  /** Completes "You'll need a …" */
  need: string;
  needSticker: string;
  /** Completes "and a monthly salary from …" */
  salary: string;
  note: string;
};

// Requirements copied from the current familyvisauae.ae. Re-check them against
// GDRFA / ICP before launch.
export const MEMBERS: Member[] = [
  {
    id: "spouse",
    label: "spouse",
    labelSticker: "/stickers/newlyweds.webp",
    sticker: "/stickers/couple.webp",
    need: "marriage certificate",
    needSticker: "/stickers/holding-marriage-certificate.webp",
    salary: "AED 4,000",
    note: "Or AED 3,000 if your employer provides accommodation.",
  },
  {
    id: "children",
    label: "children",
    labelSticker: "/stickers/toddler.webp",
    sticker: "/stickers/children.webp",
    need: "birth certificate",
    needSticker: "/stickers/holding-birth-certificate.webp",
    salary: "AED 4,000",
    note: "Sons up to 18, or 25 while studying. Daughters until they marry.",
  },
  {
    id: "parents",
    label: "parents",
    labelSticker: "/stickers/elderly-parents.webp",
    sticker: "/stickers/grandparents.webp",
    need: "two-bedroom home",
    needSticker: "/stickers/holding-home.webp",
    salary: "AED 10,000",
    note: "For both parents, with proof that they depend on you.",
  },
];
