import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import RouteTransition from "@/app/components/RouteTransition";
import Loader from "@/app/components/Loader";
import { site } from "@/app/data/site";
import { themeInitScript } from "@/app/lib/theme";
import { promoInitScript } from "@/app/lib/promo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords: site.keywords,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Runs before first paint: show the loading screen once per session (never with reduced motion).
const loaderInitScript = `(function () {
  try {
    var root = document.documentElement;
    var seen = sessionStorage.getItem("loader-seen");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var admin = location.pathname.indexOf("/admin") === 0;
    root.classList.add(seen || reduce || admin ? "loader-skip" : "is-loading");
  } catch (e) {
    document.documentElement.classList.add("loader-skip");
  }
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + promoInitScript + loaderInitScript }} />
        <a
          href="#main"
          className="sr-only fixed left-4 top-4 z-[200] rounded-full bg-[var(--foreground)] px-4 py-2 text-sm font-medium text-[var(--background)] focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          Skip to content
        </a>
        <Loader />
        <RouteTransition />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
