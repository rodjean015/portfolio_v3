export type Project = {
  title: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  liveUrl?: string;
};

export type OtherProject = {
  title: string;
  description: string;
  tags: string[];
  url?: string;
};

export const projects: Project[] = [
  {
    title: "iKomyutPH",
    category: "Fleet intelligence & fare collection",
    description:
      "A production-ready bus ticketing system for onboard devices, paired with a fleet intelligence platform covering GPS tracking, onboard camera integration, driver behavior analytics, and a real-time operator dashboard.",
    image: "/projects/ikomyut.png",
    tags: ["Ionic", "Next.js", "NestJS", "MongoDB", "GCP", "WebSockets"],
    liveUrl: "https://ikomyut.com/",
  },
  {
    title: "iPick",
    category: "Ride-hailing mobile app",
    description:
      "A cross-platform ride-hailing app for iOS and Android with real-time driver–rider matching, live GPS tracking and route optimization, in-app payments, and an admin dashboard for operations.",
    image: "/projects/ipick.png",
    tags: ["Capacitor", "NestJS", "AWS", "Google Maps API", "WebSockets"],
    liveUrl: "https://ipickofficial.com/",
  },
  {
    title: "Ralph Gumatay",
    category: "Personal brand website",
    // TODO: confirm the description and stack
    description:
      "A personal brand site for a virtual assistant helping marketing agencies, finance brokers and real estate professionals with lead generation, admin support and social media management.",
    image: "/projects/ralph-gumatay.png",
    tags: ["Next.js", "Tailwind CSS"],
    liveUrl: "https://ralph-gumatay.vercel.app/",
  },
  {
    title: "Clip Crew",
    category: "Hair studio & shop",
    description:
      "A hair salon and clothing shop offering grooming services and curated fashion pieces in one space.",
    image: "/projects/clipcrew.png",
    tags: ["Next.js", "Tailwind CSS"],
    liveUrl: "https://www.clipcrew.shop/",
  },
  {
    title: "Hansen Partners",
    category: "Luxury real estate website",
    // TODO: confirm the stack
    description:
      "A marketing site for a Tri Valley luxury real estate team with over 33 years of success, showcasing their services, marketing reach, gallery and FAQ, built to put listings in front of buyers locally and worldwide.",
    image: "/projects/hansen-partners.png",
    tags: ["Next.js", "Tailwind CSS"],
    liveUrl: "https://jhansens.vercel.app/",
  },
];

export const otherProjects: OtherProject[] = [
  {
    title: "Poker AI with Reinforcement Learning",
    description:
      "An autonomous poker agent that ingests live game data and uses reinforcement learning to predict opponent behavior and adapt strategy in real time.",
    tags: ["Python", "TensorFlow", "Scikit-learn", "Flask", "GCP"],
  },
  {
    title: "Casino Strategy Bots",
    description:
      "Blackjack and Baccarat bots with adaptive betting systems and Hi-Lo card counting, plus a desktop UI for monitoring performance and tuning strategy live.",
    tags: ["Python", "Ttkbootstrap"],
  },
];
