/**
 * Public URL of the live site, used for canonical links, the sitemap, robots.txt and
 * social cards. rodjeanverzosa.com redirects to www, so www is the canonical host.
 * Override with NEXT_PUBLIC_SITE_URL if the domain ever changes.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.rodjeanverzosa.com";

export const site = {
  name: "Rodjean Verzosa",
  role: "Fullstack Developer",
  url: siteUrl.replace(/\/$/, ""),
  /** Default meta description (aim for 140–160 characters). */
  description:
    "Rodjean Verzosa is a fullstack developer building web and mobile products end to end: Next.js, React, NestJS, Ionic, real-time backends and cloud.",
  keywords: [
    "Rodjean Verzosa",
    "fullstack developer",
    "full-stack developer Philippines",
    "Next.js developer",
    "React developer",
    "NestJS developer",
    "mobile app developer",
    "Ionic developer",
    "TypeScript",
    "freelance web developer",
    "remote software engineer",
  ],
  email: "rodjeanverzosa001@gmail.com",
  github: "https://github.com/rodjean015/",
  linkedin: "https://www.linkedin.com/in/rodjean-verzosa-326a7b255",
  location: "Remote",
  /** IANA time zone for the "local time" clock in the contact section. */
  timezone: "Asia/Manila",
  resumeUrl: "/resume.pdf",
  yearsExperience: 3,
};
