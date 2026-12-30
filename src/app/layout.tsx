import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// opsz gives headlines the Inter Display cut. Inter has no Arabic, so an Arabic version needs a second font.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: "Family Visa UAE | Requirements and Cost Calculator",
  description:
    "Check the salary and documents you need to sponsor your spouse, children or parents in the UAE, then estimate the government fees.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
