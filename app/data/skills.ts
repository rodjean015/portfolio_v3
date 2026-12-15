export type SkillCategory = {
  category: string;
  blurb: string;
  items: string[];
};

export const skills: SkillCategory[] = [
  {
    category: "Frontend",
    blurb: "Fast, accessible interfaces with typed, reusable components.",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    category: "Backend",
    blurb: "APIs and real-time services with clear contracts.",
    items: ["Node.js", "Nest.js", "WebSockets", "Python"],
  },
  {
    category: "Data",
    blurb: "Schemas and queries designed around how the app reads.",
    items: ["MongoDB", "Supabase", "PostgreSQL", "SQL"],
  },
  {
    category: "Infrastructure",
    blurb: "Containerised deploys and CI pipelines that stay boring.",
    items: ["Docker", "Google Cloud", "AWS", "Vercel", "GitHub Actions", "Firebase"],
  },
  {
    category: "Mobile",
    blurb: "Cross-platform and native apps for iOS and Android.",
    items: ["React Native", "Expo", "Ionic", "Capacitor", "Kotlin", "Java", "Swift"],
  },
  {
    category: "Machine Learning",
    blurb: "Models for prediction, strategy and computer vision.",
    items: ["Python", "TensorFlow", "scikit-learn", "Pandas", "Computer Vision"],
  },
  {
    category: "Tools",
    blurb: "The everyday workflow: version control, testing APIs, design handoff and planning.",
    items: [
      "Git",
      "GitHub",
      "VS Code",
      "Postman",
      "Chrome DevTools",
      "Figma",
      "Jira",
      "Linux & Bash",
      "npm",
      "Claude Code",
    ],
  },
];
