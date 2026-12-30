export type MemberId = "spouse" | "children" | "parents";

type Point = { x: number; y: number };

export type Member = {
  id: MemberId;
  label: string;
  salary: string;
  salaryNote: string;
  documents: string[];
  /** Centre of each face, in the photo's own pixels. Always two frames. */
  faces: [Point, Point];
};

export const PHOTO = {
  src: "/images/family-dubai.webp",
  width: 1556,
  height: 612,
  /** The sponsor's face, where the frames start on page load. */
  sponsor: { x: 902, y: 215 },
};

// Requirements copied from the current familyvisauae.ae. Re-check them against
// GDRFA / ICP before launch.
export const MEMBERS: Member[] = [
  {
    id: "spouse",
    label: "Spouse",
    salary: "4,000",
    salaryNote: "Or AED 3,000 if your employer provides accommodation.",
    documents: ["Attested marriage certificate", "Passport copy and recent photo"],
    faces: [
      { x: 1064, y: 286 },
      { x: 1064, y: 286 },
    ],
  },
  {
    id: "children",
    label: "Children",
    salary: "4,000",
    salaryNote:
      "Sons up to 18, or 25 while studying. Unmarried daughters at any age.",
    documents: [
      "Attested birth certificate for each child",
      "Passport copy and recent photo",
    ],
    faces: [
      { x: 728, y: 278 },
      { x: 912, y: 80 },
    ],
  },
  {
    id: "parents",
    label: "Parents",
    salary: "10,000",
    salaryNote: "To sponsor both parents together.",
    documents: [
      "Tenancy contract for two bedrooms or more",
      "Proof that they depend on you financially",
    ],
    faces: [
      { x: 500, y: 290 },
      { x: 624, y: 248 },
    ],
  },
];
