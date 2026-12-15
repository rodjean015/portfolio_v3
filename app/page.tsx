import Hero from "@/app/components/Hero";
import About from "@/app/components/About";
import Skills from "@/app/components/Skills";
import Projects from "@/app/components/Projects";
import Experience from "@/app/components/Experience";
import Contact from "@/app/components/Contact";
import AffiliatePromo from "@/app/components/AffiliatePromo";
import JsonLd from "@/app/components/JsonLd";
import { site } from "@/app/data/site";
import { experience } from "@/app/data/experience";
import { skills } from "@/app/data/skills";

// Structured data: tells search engines (and AI answers) who this site is about.
const personId = `${site.url}/#person`;
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#profile`,
      url: site.url,
      name: `${site.name} — ${site.role}`,
      isPartOf: { "@id": `${site.url}/#website` },
      mainEntity: { "@id": personId },
    },
    {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      jobTitle: site.role,
      description: site.description,
      url: site.url,
      image: `${site.url}/profile-pic.png`,
      email: `mailto:${site.email}`,
      sameAs: [site.github, site.linkedin],
      worksFor: experience[0] ? { "@type": "Organization", name: experience[0].company } : undefined,
      knowsAbout: skills.flatMap((c) => c.items),
    },
  ],
};

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <JsonLd data={jsonLd} />
      <Hero />
      {/* <About /> */}
      <Skills />
      <Projects />
      <Experience />
      <AffiliatePromo />
      <Contact />
    </main>
  );
}
