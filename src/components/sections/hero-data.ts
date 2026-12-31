export type MemberId = "spouse" | "children" | "parents";

export type Member = {
  id: MemberId;
  /** Completes "Bring your … to the UAE." */
  label: string;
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
    sticker: "/stickers/couple.webp",
    need: "marriage certificate",
    needSticker: "/stickers/marriage-certificate.webp",
    salary: "AED {salary}",
    note: "Or AED {salary_housed} if your employer provides accommodation.",
  },
  {
    id: "children",
    label: "children",
    sticker: "/stickers/children.webp",
    need: "birth certificate",
    needSticker: "/stickers/birth-certificate.webp",
    salary: "AED {salary}",
    note: "Sons up to 18, or 25 while studying. Daughters until they marry.",
  },
  {
    id: "parents",
    label: "parents",
    sticker: "/stickers/grandparents.webp",
    need: "two-bedroom home",
    needSticker: "/stickers/home.webp",
    salary: "AED {salary_parents}",
    note: "For both parents, with proof that they depend on you.",
  },
];
