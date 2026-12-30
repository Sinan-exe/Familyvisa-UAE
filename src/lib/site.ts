export function whatsappLink(message: string) {
  return `https://wa.me/971581029999?text=${encodeURIComponent(message)}`;
}

export const site = {
  whatsappUrl: whatsappLink(
    "Hello! I would like to ask about a UAE family visa. Could you share the documents, processing time and fees?",
  ),
  phone: { label: "+971 58 102 9999", href: "tel:+971581029999" },
  email: "sales@familyvisauae.ae",
  address: "Shop 21-1, Al Nahda Center, Al Nahda Street, Al Qusais, Dubai",
  mapUrl: "https://maps.google.com/?cid=16739470543294506288",
  company: { name: "Arab First Business Consultants", url: "https://arabfirst.ae/" },
};
