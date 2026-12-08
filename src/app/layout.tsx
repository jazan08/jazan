import type { Metadata } from "next";
import {
  IBM_Plex_Sans_Arabic,
  Readex_Pro,
  Amiri,
  Cormorant_Garamond,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const readexPro = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-readex",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "جازان | JAZAN — Interactive Tourism Experience",
  description:
    "Explore Jazan, Saudi Arabia — from the mist-veiled Khawlani coffee terraces of Fayfa & Al-Dayer and Tihama's jasmine plains to the Red Sea coast and Farasan Islands.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${ibmArabic.variable} ${readexPro.variable} ${amiri.variable} ${cormorant.variable} ${spaceMono.variable}`}
    >
      <body className="bg-[#060B09] text-[#F8F4EC] antialiased">
        {children}
      </body>
    </html>
  );
}
