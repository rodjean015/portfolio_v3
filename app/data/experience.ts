export type ExperienceItem = {
  role: string;
  company: string;
  start: string;
  end: string;
  current?: boolean;
  /** Company logo in /public (square works best). Falls back to initials. */
  logo?: string;
  points: string[];
  stack?: string[];
};

export const experience: ExperienceItem[] = [
  {
    role: "Senior Software Engineer (Fullstack)",
    company: "iKomyutPH",
    logo: "/logos/ikomyut.png",
    start: "Aug 2025",
    end: "Present",
    current: true,
    points: [
      "Architected a production bus ticketing system and fleet intelligence platform: GPS tracking, camera integration, and a real-time operator dashboard.",
      "Own full-stack architecture across mobile (Ionic), web (Next.js), and backend (NestJS), plus GCP infrastructure.",
    ],
    stack: ["Ionic", "Next.js", "NestJS", "GCP"],
  },
  {
    role: "Senior Software Engineer (Mobile & Fullstack)",
    company: "iPick",
    logo: "/logos/ipick.png",
    start: "Dec 2024",
    end: "Present",
    current: true,
    points: [
      "Built a cross-platform ride-hailing app (Capacitor) with real-time driver–rider matching, live GPS tracking, and in-app payments via 2C2P.",
      "Cut monthly Google Maps API costs by 40%+ and resolved a misconfigured AWS S3 bucket security exposure.",
    ],
    stack: ["Capacitor", "NestJS", "AWS", "Google Maps"],
  },
  {
    role: "Software Engineer (Machine Learning)",
    company: "Kakao Story",
    logo: "/logos/kakaostory.png",
    start: "May 2024",
    end: "Dec 2024",
    points: [
      "Built autonomous Blackjack and Baccarat bots with adaptive betting systems and a Hi-Lo card counting algorithm.",
      "Developed a Poker AI (Scikit-learn, TensorFlow, reinforcement learning) deployed on GCP with automated CI/CD.",
    ],
    stack: ["Python", "TensorFlow", "Scikit-learn", "GCP"],
  },
  {
    role: "Data Analyst",
    company: "Accenture Inc.",
    logo: "/logos/accenture.svg",
    start: "Feb 2018",
    end: "Mar 2024",
    points: [
      "Handled end-to-end medical claims processing and HIPAA-compliant prior authorizations for a healthcare client.",
    ],
  },
];
