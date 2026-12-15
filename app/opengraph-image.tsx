import { renderOgImage, ogSize } from "@/app/lib/og";
import { site } from "@/app/data/site";

export const alt = `${site.name} — ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Portfolio",
    title: "Building web & mobile products that",
    accent: "ship.",
    subtitle: "Next.js · React · NestJS · Ionic · real-time backends · cloud",
  });
}
