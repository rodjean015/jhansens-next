import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const sans = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Julie Hansen Partners | Tri Valley Luxury Real Estate",
  description:
    "Comprehensive marketing for luxury Tri Valley homes, with local, national and international exposure. Over 33 years of real estate success.",
};

// Runs before first paint: on repeat visits in the same tab session, hide the preloader at once
// (key must match SEEN_KEY in components/Preloader.tsx)
const preloaderSkip = `try{if(sessionStorage.getItem("jh-preloaded"))document.documentElement.classList.add("pl-seen")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
      suppressHydrationWarning // the head script may add the pl-seen class before React hydrates
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preloaderSkip }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
