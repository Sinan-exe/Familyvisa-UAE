export type Card = { title: string; text: string; href: string; sticker: string; tint: string };

/** The three visa pages, in each page's own colour. Used by the menu and the blog. */
export const VISA_CARDS: Card[] = [
  {
    title: "Spouse visa",
    text: "Bring your husband or wife to live with you.",
    href: "/spouse-visa",
    sticker: "/stickers/newlyweds.webp",
    tint: "#fbdcd3",
  },
  {
    title: "Children’s visa",
    text: "For sons, daughters and newborns.",
    href: "/children-visa",
    sticker: "/stickers/children.webp",
    tint: "#cfeaf8",
  },
  {
    title: "Parents’ visa",
    text: "Bring your mother and father to stay.",
    href: "/parents-visa",
    sticker: "/stickers/elderly-parents.webp",
    tint: "#fbe3bd",
  },
];
