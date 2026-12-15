import { renderOgImage, ogSize } from "@/app/lib/og";
import { commissionLabel } from "@/app/data/affiliate";
import { site } from "@/app/data/site";

export const alt = `Affiliate program — ${site.name}`;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({
    eyebrow: "Affiliate program",
    title: "Refer a client, earn",
    accent: `${commissionLabel}.`,
    subtitle: "Free to join, no cap. Earn on the first paid invoice of every client you refer.",
  });
}
