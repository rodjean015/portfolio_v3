import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/app/data/site";

export const ogSize = { width: 1200, height: 630 };

/** Shared 1200×630 social card: dark, with the green accent, monogram and portrait. */
export async function renderOgImage({
  eyebrow,
  title,
  accent,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle: string;
}) {
  const photo = await readFile(join(process.cwd(), "public/profile-pic.png"));
  const photoSrc = `data:image/png;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0a0a0a",
          backgroundImage:
            "radial-gradient(circle at 85% 0%, rgba(16,185,129,0.35), transparent 45%), radial-gradient(circle at 0% 100%, rgba(20,184,166,0.15), transparent 40%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg width="56" height="54" viewBox="6.5 6 29 28" fill="none">
              <path d="M8.5 32V8h8a6 6 0 0 1 0 12h-8" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M13 20l7.6 12L29.2 8" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="32.5" cy="31" r="2.2" fill="#10b981" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 30, fontWeight: 700 }}>{site.name}</div>
              <div style={{ fontSize: 18, color: "#a1a1aa", letterSpacing: 4, textTransform: "uppercase" }}>
                {site.role}
              </div>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only supports <img> */}
          <img
            src={photoSrc}
            width={104}
            height={104}
            alt=""
            style={{ borderRadius: 999, border: "4px solid rgba(16,185,129,0.6)" }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              color: "#6ee7b7",
              letterSpacing: 5,
              textTransform: "uppercase",
              marginBottom: 20,
            }}
          >
            {eyebrow}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            {/* One span per word so the line wraps between words, accent included */}
            {title.split(" ").map((word, i) => (
              <span key={i} style={{ marginRight: 20 }}>
                {word}
              </span>
            ))}
            {accent && <span style={{ color: "#34d399" }}>{accent}</span>}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa", marginTop: 24, maxWidth: 900 }}>
            {subtitle}
          </div>
        </div>
      </div>
    ),
    ogSize
  );
}
