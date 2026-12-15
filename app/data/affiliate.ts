/**
 * Content for the /affiliate page and the places that promote it
 * (navbar, announcement bar, home page promo, footer).
 *
 * TODO: confirm the commission, terms and payout methods before publishing,
 * and paste your real affiliate links into `affiliateUrl` for each tool.
 */

export const referral = {
  /** Share of the referred project's first paid invoice, as a fraction. */
  commissionRate: 0.1,
  /** Short version for badges and banners. */
  headline: "Earn 10% for every client you refer",
  steps: [
    {
      title: "Apply",
      body: "Fill in a one-minute application. I'll reply with your personal referral code and everything you need.",
    },
    {
      title: "Introduce",
      body: "Send a business, startup or team my way. They mention your code, or you CC me in an intro email.",
    },
    {
      title: "Earn",
      body: "When the project is signed and the first invoice is paid, you receive your commission. No caps.",
    },
  ],
  idealReferrals: [
    "Startups building an MVP",
    "Businesses that need a mobile app",
    "Teams modernising a legacy system",
    "Agencies that need extra dev capacity",
    "Founders with a SaaS idea",
    "Transport & logistics platforms",
  ],
  terms: [
    "Commission is paid once the client's first invoice clears.",
    "Applies to new clients who aren't already in touch with me.",
    "No limit on how many clients you refer.",
    "Payout by bank transfer, GCash or PayPal.",
  ],
  sources: ["My network", "An agency", "A community", "Something else"],
  faqs: [
    {
      q: "Who can join?",
      a: "Anyone: past clients, fellow developers, designers, agencies, or friends who know a business that needs software.",
    },
    {
      q: "How is the commission calculated?",
      a: "It's a percentage of the first paid invoice of the project you referred. The exact amount is confirmed in writing before work starts, so there are no surprises.",
    },
    {
      q: "What kind of projects count?",
      a: "Web apps, mobile apps, backends, dashboards and integrations: the same work you can see in my projects. Small fixes and support retainers are discussed case by case.",
    },
    {
      q: "Do the recommended tools cost me extra?",
      a: "No. Some links on this page are affiliate links: if you sign up I may earn a small commission, at no extra cost to you. I only list tools I use in real projects.",
    },
  ],
};

export type Tool = {
  name: string;
  category: string;
  description: string;
  /** Official site, used when there is no affiliate link yet. */
  url: string;
  /** Your affiliate/referral link. Leave empty until you have one. */
  affiliateUrl?: string;
  /** Optional perk shown on the card, e.g. "$200 free credit". */
  perk?: string;
};

export const tools: Tool[] = [
  {
    name: "Vercel",
    category: "Hosting",
    description: "Where my Next.js sites deploy: previews on every push and a global edge network.",
    url: "https://vercel.com",
    affiliateUrl: "",
  },
  {
    name: "Supabase",
    category: "Backend",
    description: "Postgres, auth and storage in minutes. Powers forms and dashboards like this site's.",
    url: "https://supabase.com",
    affiliateUrl: "",
  },
  {
    name: "Google Cloud",
    category: "Cloud",
    description: "Runs the production backends and ML workloads I build for transport platforms.",
    url: "https://cloud.google.com",
    affiliateUrl: "",
  },
  {
    name: "MongoDB Atlas",
    category: "Database",
    description: "Managed MongoDB for real-time apps, with backups and scaling handled for you.",
    url: "https://www.mongodb.com/atlas",
    affiliateUrl: "",
  },
  {
    name: "Namecheap",
    category: "Domains",
    description: "Affordable domains with free privacy protection: my go-to for new projects.",
    url: "https://www.namecheap.com",
    affiliateUrl: "",
  },
  {
    name: "Notion",
    category: "Productivity",
    description: "Specs, roadmaps and client handovers, all in one shared workspace.",
    url: "https://www.notion.so",
    affiliateUrl: "",
  },
];

/** Formats the commission rate for display, e.g. 0.1 → "10%". */
export const commissionLabel = `${Math.round(referral.commissionRate * 100)}%`;
