import type { Metadata } from "next";
import AffiliateContent from "@/app/components/affiliate/AffiliateContent";
import { commissionLabel, referral } from "@/app/data/affiliate";
import JsonLd from "@/app/components/JsonLd";
import { getAffiliateLinks } from "@/app/lib/supabase";
import { site } from "@/app/data/site";

const title = "Affiliate program";
const description = `Refer a client to ${site.name} and earn ${commissionLabel} of their first paid invoice. Free to join, no cap, plus the developer tools I recommend.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/affiliate" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "/affiliate", title: `${title} — ${site.name}`, description },
  twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: referral.faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default async function AffiliatePage() {
  const gear = await getAffiliateLinks();
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <JsonLd data={faqJsonLd} />
      <AffiliateContent gear={gear} />
    </main>
  );
}
