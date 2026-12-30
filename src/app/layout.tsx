import type { Metadata } from "next";
import "./globals.css";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Readex+Pro:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap";

export const metadata: Metadata = {
  title: "جازان | JAZAN — Interactive Tourism Experience",
  description:
    "Explore Jazan, Saudi Arabia — from the mist-veiled Khawlani coffee terraces of Fayfa & Al-Dayer and Tihama's jasmine plains to the Red Sea coast and Farasan Islands.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body className="bg-[#060B09] text-[#F8F4EC] antialiased">
        {children}
      </body>
    </html>
  );
}
