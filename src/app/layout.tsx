import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import PenCursor from "@/components/PenCursor";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const sans = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-instrument",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

export const metadata: Metadata = {
  title: { default: "Menawi Art | Architecture Studio", template: "%s | Menawi Art" },
  description:
    "Menawi Art is an architecture studio designing interiors, exteriors and whole buildings.",
};

export const viewport: Viewport = { themeColor: "#eff0ef" };

// Runs before the first paint: the preloader covers a fresh load of the homepage, not links inside the site.
// The timer is a safety net, so the page can never stay covered.
const intro = `try{if(location.pathname==="/"&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var c=document.documentElement.classList;c.add("loading");history.scrollRestoration="manual";setTimeout(function(){c.remove("loading");dispatchEvent(new Event("menawi:open"))},12000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // suppressHydrationWarning: browser extensions add their own attributes to these tags.
  return (
    <html lang="en" className={sans.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: intro }} />
        <SmoothScroll />
        {children}
        <PenCursor />
      </body>
    </html>
  );
}
