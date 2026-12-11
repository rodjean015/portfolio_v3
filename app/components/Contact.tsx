"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";
import { site } from "@/app/data/site";
import ContactForm from "@/app/components/ContactForm";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const socials = [
  { label: "Email", value: site.email, href: `mailto:${site.email}` },
  { label: "LinkedIn", value: site.name, href: site.linkedin },
  { label: "GitHub", value: "@rodjean015", href: site.github },
];

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path
        d="M5 11l6-6m0 0H6m5 0v5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const section = sectionRef.current;
      if (!section || !contextSafe) return;
      const mm = gsap.matchMedia();
      const cleanups: (() => void)[] = [];

      // ── Copy email: label scrambles to a confirmation and back ─────────
      const copyBtn = section.querySelector<HTMLButtonElement>(".ct-copy");
      const copyLabel = section.querySelector<HTMLElement>(".ct-copy-label");
      if (copyBtn && copyLabel) {
        const original = copyLabel.textContent ?? "Copy email";
        const onCopy = contextSafe(async () => {
          try {
            await navigator.clipboard.writeText(site.email);
          } catch {
            window.location.href = `mailto:${site.email}`;
            return;
          }
          const scramble = { chars: "lowerCase", speed: 0.8 };
          gsap
            .timeline({ overwrite: true })
            .to(copyLabel, { duration: 0.6, scrambleText: { text: "Copied!", ...scramble } })
            .to(copyLabel, { duration: 0.6, scrambleText: { text: original, ...scramble } }, "+=1.4");
        });
        copyBtn.addEventListener("click", onCopy);
        cleanups.push(() => copyBtn.removeEventListener("click", onCopy));
      }

      // ── Live local time (client-only, so prerendering stays static) ──
      const clock = section.querySelector<HTMLElement>(".ct-time");
      if (clock) {
        const format = new Intl.DateTimeFormat("en-US", {
          timeZone: site.timezone,
          hour: "numeric",
          minute: "2-digit",
        });
        const tick = () => {
          clock.textContent = format.format(new Date());
        };
        tick();
        const id = window.setInterval(tick, 15_000);
        cleanups.push(() => window.clearInterval(id));
      }

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Panel opens up from a rounded card to full bleed ─────────────
        gsap.fromTo(
          ".ct-panel",
          { clipPath: "inset(10% 5% 0% 5% round 56px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: section, start: "top bottom", end: "top 20%", scrub: true },
          }
        );

        // ── Headline letters fly in from scattered positions (scrubbed) ──
        SplitText.create(".ct-heading", {
          type: "chars,words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              x: () => gsap.utils.random(-160, 160),
              y: () => gsap.utils.random(-120, 120),
              rotation: () => gsap.utils.random(-70, 70),
              scale: () => gsap.utils.random(0.3, 1.4),
              autoAlpha: 0,
              ease: "power2.out",
              stagger: { each: 0.015, from: "random" },
              scrollTrigger: {
                trigger: ".ct-heading",
                start: "top 95%",
                end: "top 45%",
                scrub: 1,
              },
            }),
        });

        gsap.from(".ct-fade", {
          y: 30,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".ct-body", start: "top 85%" },
        });

        gsap.from(".ct-row", {
          yPercent: 100,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power4.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".ct-links", start: "top 90%" },
        });
        gsap.from(".ct-form", {
          y: 50,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ct-body", start: "top 85%" },
        });
      });

      return () => {
        cleanups.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section id="contact" ref={sectionRef} data-nav-dark className="relative">
      <div className="ct-panel relative overflow-hidden bg-zinc-950 text-zinc-50">
        {/* Ambient glow + grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-20%] h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[140px]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black_30%,transparent_100%)]" />
        </div>

        <div className="relative mx-auto max-w-6xl px-6 pt-24 sm:pt-32">
          <p className="ct-fade inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Contact · Open to new projects
          </p>

          <h2 className="ct-heading mt-6 text-[clamp(3rem,10vw,8.5rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
            Let&apos;s build
            <br />
            <span className="text-emerald-400">something</span> great.
          </h2>

          <div className="ct-body mt-12 grid gap-12 sm:mt-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
            {/* Info column */}
            <div className="flex flex-col">
              <p className="ct-fade max-w-md text-lg leading-8 text-zinc-400">
                Have a product in mind, a team that needs another engineer, or just want to talk
                shop? Send a message, or reach me directly.
              </p>

              <div className="ct-fade mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${site.email}`}
                  className="break-all text-lg font-medium text-zinc-50 underline decoration-zinc-700 decoration-1 underline-offset-8 transition-colors hover:decoration-emerald-400 sm:text-xl"
                >
                  {site.email}
                </a>
                <button
                  type="button"
                  className="ct-copy inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-xs text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
                >
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5">
                    <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M3 10V4.5A1.5 1.5 0 014.5 3H10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span className="ct-copy-label inline-block min-w-[5.5rem] text-left" aria-live="polite">
                    Copy email
                  </span>
                </button>
              </div>

              {/* At a glance */}
              <dl className="ct-fade mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10">
                {[
                  { label: "Local time", value: <span className="ct-time tabular-nums">--:--</span>, hint: "Philippines (GMT+8)" },
                  { label: "Availability", value: "Open", hint: "Freelance & full-time" },
                  { label: "Works", value: site.location, hint: "Async-friendly" },
                  { label: "Stack", value: "Full-stack", hint: "Web, mobile, cloud" },
                ].map((item) => (
                  <div key={item.label} className="bg-zinc-950/80 p-5">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{item.label}</dt>
                    <dd className="mt-2 text-lg font-semibold tracking-tight text-white">{item.value}</dd>
                    <dd className="mt-0.5 text-xs text-zinc-500">{item.hint}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Form card */}
            <div className="ct-form relative rounded-[2rem] border border-white/10 bg-white/[.03] p-6 shadow-[0_40px_120px_-40px_rgba(16,185,129,0.35)] backdrop-blur-xl sm:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent"
              />
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300/80">Send a message</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-white">Tell me about your project</p>
              <div className="mt-7">
                <ContactForm />
              </div>
            </div>
          </div>

          {/* Links */}
          <ul className="ct-links mb-20 mt-16 border-t border-white/10 sm:mb-28 sm:mt-24">
            {socials.map((s) => (
              <li key={s.label} className="overflow-hidden border-b border-white/10">
                <a
                  href={s.href}
                  target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="ct-row group flex items-center justify-between gap-4 py-5 sm:gap-6 sm:py-6"
                >
                  {/* Phones: label above value. Larger screens: label left, value right. */}
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 sm:text-xs">{s.label}</span>
                    <span className="truncate text-base text-zinc-300 transition-colors duration-300 group-hover:text-white sm:text-2xl">
                      {s.value}
                    </span>
                  </span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 transition-[background-color,border-color,color,rotate] duration-300 group-hover:rotate-45 group-hover:border-emerald-400 group-hover:bg-emerald-400 group-hover:text-zinc-950">
                    <Arrow className="h-4 w-4" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
