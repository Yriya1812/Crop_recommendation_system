import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Newsreader } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  display: "swap",
});

const body = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Crop Recommendation System",
  description:
    "Enter seven soil and weather readings and a Random Forest model picks the best of 22 crops to grow. A Next.js front end for the Crop Recommendation System.",
  openGraph: {
    title: "Crop Recommendation System",
    description:
      "What should this field grow? Seven readings in, one of 22 crops out.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#dce8e2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
