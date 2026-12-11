import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import Loader from "@/app/components/Loader";
import { site } from "@/app/data/site";
import { themeInitScript } from "@/app/lib/theme";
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
  title: `${site.name} — ${site.role}`,
  description: `Portfolio of ${site.name}, a ${site.role.toLowerCase()} building web and mobile products end to end.`,
};

// Runs before first paint: show the loading screen once per session (never with reduced motion).
const loaderInitScript = `(function () {
  try {
    var root = document.documentElement;
    var seen = sessionStorage.getItem("loader-seen");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add(seen || reduce ? "loader-skip" : "is-loading");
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
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + loaderInitScript }} />
        <Loader />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
