"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { about } from "@/app/data/about";
import { site } from "@/app/data/site";
import { projects } from "@/app/data/projects";
import { skills } from "@/app/data/skills";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const technologies = new Set(skills.flatMap((s) => s.items)).size;

const stats = [
  { value: site.yearsExperience, suffix: "+", label: "Years shipping production code" },
  { value: projects.length, suffix: "", label: "Featured product launches" },
  { value: technologies, suffix: "", label: "Technologies in daily rotation" },
];

const BADGE_TEXT = "Fullstack developer • Open to work • ";

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Portrait: wipes up from the bottom, then drifts with scroll ────
        gsap
          .timeline({ scrollTrigger: { trigger: ".ab-photo", start: "top 80%" } })
          .fromTo(
            ".ab-photo",
            { clipPath: "inset(100% 0% 0% 0% round 28px)" },
            { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.3, ease: "power4.inOut" }
          )
          .from(".ab-photo-img", { scale: 1.35, duration: 1.6, ease: "power3.out" }, 0)
          .from(".ab-badge", { scale: 0, rotation: -120, duration: 1, ease: "back.out(1.8)" }, 0.7)
          .from(".ab-card-fade", { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 0.6);

        gsap.fromTo(
          ".ab-photo-inner",
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: ".ab-photo", start: "top bottom", end: "bottom top", scrub: true },
          }
        );

        // ── Rotating badge: spins forever, faster while scrolling ──────────
        const spin = gsap.to(".ab-badge-text", {
          rotation: 360,
          duration: 16,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        });
        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = Math.min(Math.abs(self.getVelocity()) / 200, 10);
            gsap.killTweensOf(spin);
            spin.timeScale(1 + boost);
            gsap.to(spin, { timeScale: 1, duration: 1.4, ease: "power2.out" });
          },
        });

        // ── Lead statement: words light up as you read down the page ───────
        SplitText.create(".ab-lead", {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: {
                  trigger: ".ab-lead",
                  start: "top 80%",
                  end: "bottom 45%",
                  scrub: true,
                },
              }
            ),
        });

        gsap.from(".ab-fade", {
          y: 24,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: ".ab-body", start: "top 85%" },
        });

        // ── Stats: divider draws, numbers count up ─────────────────────────
        const statsTl = gsap.timeline({
          scrollTrigger: { trigger: ".ab-stats", start: "top 88%" },
        });
        statsTl.from(".ab-stats-line", {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 1.2,
          ease: "power3.inOut",
        });
        gsap.utils.toArray<HTMLElement>(".ab-stat-num", section).forEach((el, i) => {
          const target = Number(el.dataset.value);
          const counter = { v: 0 };
          statsTl.to(
            counter,
            {
              v: target,
              duration: 1.4,
              ease: "power3.out",
              onUpdate: () => {
                el.textContent = String(Math.round(counter.v));
              },
            },
            0.2 + i * 0.12
          );
        });
        statsTl.from(".ab-stat-label", { y: 10, autoAlpha: 0, duration: 0.6, stagger: 0.12 }, 0.3);
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section id="about" ref={sectionRef} className="relative py-28">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-[0.85fr_1.4fr] lg:gap-20">
        {/* Portrait card */}
        <div className="mx-auto w-full max-w-sm lg:mx-0 lg:max-w-none">
          <div className="relative">
            <div className="ab-photo relative aspect-[4/5] overflow-hidden rounded-[28px] bg-zinc-100 dark:bg-zinc-900">
              <div className="ab-photo-inner absolute inset-[-8%_0]">
                <Image
                  src="/profile-pic.png"
                  alt={`Portrait of ${site.name}`}
                  fill
                  sizes="(min-width: 1024px) 400px, 384px"
                  className="ab-photo-img object-cover object-[50%_20%]"
                />
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent"
              />
            </div>

            {/* Rotating badge */}
            <div className="ab-badge absolute -bottom-8 -right-4 grid h-32 w-32 place-items-center rounded-full bg-zinc-950 text-zinc-50 shadow-xl sm:-right-8 dark:bg-zinc-50 dark:text-zinc-950">
              <svg viewBox="0 0 120 120" aria-hidden className="ab-badge-text absolute inset-0 h-full w-full">
                <defs>
                  <path id="ab-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text className="fill-current font-mono text-[9px] uppercase">
                  {/* textLength = circumference (2π × 44), so the phrase wraps the circle exactly */}
                  <textPath href="#ab-circle" textLength="276" lengthAdjust="spacing">
                    {BADGE_TEXT}
                  </textPath>
                </text>
              </svg>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-400 text-zinc-950">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-4 w-4">
                  <path d="M5 11l6-6m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="ab-card-fade text-lg font-semibold tracking-tight text-[var(--foreground)]">{site.name}</p>
              <p className="ab-card-fade mt-0.5 text-sm text-zinc-500">
                {site.role} · {site.location}
              </p>
            </div>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ab-card-fade group inline-flex items-center gap-2 rounded-full border border-black/[.1] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-black/[.04] dark:border-white/[.14] dark:hover:bg-white/[.06]"
            >
              Résumé
              <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5">
                <path d="M8 3v8m0 0l-3.5-3.5M8 11l3.5-3.5M3 13.5h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>

        {/* Story */}
        <div className="ab-body flex flex-col lg:pt-4">
          <h2 className="ab-fade font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">About · Who I am</h2>

          <p className="ab-lead mt-6 text-[1.75rem] font-medium leading-[1.3] tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl sm:leading-[1.25]">
            {about.lead}
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 sm:gap-8">
            {about.paragraphs.map((p) => (
              <p key={p} className="ab-fade text-base leading-7 text-zinc-600 dark:text-zinc-400">
                {p}
              </p>
            ))}
          </div>

          <div className="ab-stats relative mt-14 pt-8">
            <span className="ab-stats-line absolute inset-x-0 top-0 h-px bg-black/[.1] dark:bg-white/[.12]" />
            <dl className="grid grid-cols-3 gap-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-4xl font-semibold tracking-[-0.04em] text-[var(--foreground)] tabular-nums sm:text-5xl">
                    <span className="ab-stat-num" data-value={stat.value}>
                      {stat.value}
                    </span>
                    <span className="text-emerald-500">{stat.suffix}</span>
                  </dd>
                  <dd className="ab-stat-label mt-2 max-w-[10rem] text-xs leading-5 text-zinc-500 sm:text-sm">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
