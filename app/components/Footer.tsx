"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";
import { site } from "@/app/data/site";
import { LogoMark } from "@/app/components/Logo";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin);

const navigation = [
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/#contact", label: "Contact" },
];

const elsewhere = [
  { href: site.github, label: "GitHub", external: true },
  { href: site.linkedin, label: "LinkedIn", external: true },
  { href: `mailto:${site.email}`, label: "Email", external: false },
  { href: site.resumeUrl, label: "Résumé", external: true },
];

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Link whose label rolls up to reveal a second copy on hover. */
function RollLink({ href, label, external }: { href: string; label: string; external?: boolean }) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="group inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
    >
      <span className="relative block h-5 overflow-hidden">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2">
          <span className="block h-5 leading-5">{label}</span>
          <span aria-hidden className="block h-5 leading-5 text-emerald-400">
            {label}
          </span>
        </span>
      </span>
      {external && (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3 w-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <path d="M5 11l6-6m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </a>
  );
}

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const footer = footerRef.current;
      if (!footer || !contextSafe) return;
      const cleanups: (() => void)[] = [];

      // ── Back-to-top ring tracks progress through the whole page ─────────
      const ring = footer.querySelector<SVGCircleElement>(".ft-ring");
      if (ring) {
        gsap.set(ring, { strokeDasharray: RING_CIRCUMFERENCE, strokeDashoffset: RING_CIRCUMFERENCE });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) =>
            gsap.to(ring, {
              strokeDashoffset: RING_CIRCUMFERENCE * (1 - self.progress),
              duration: 0.3,
              ease: "power2.out",
              overwrite: true,
            }),
        });
      }

      const topButton = footer.querySelector<HTMLButtonElement>(".ft-top");
      if (topButton) {
        const onTop = contextSafe(() => {
          gsap.to(window, {
            scrollTo: { y: 0, autoKill: true },
            duration: prefersReducedMotion() ? 0 : 1.6,
            ease: "power4.inOut",
          });
        });
        topButton.addEventListener("click", onTop);
        cleanups.push(() => topButton.removeEventListener("click", onTop));
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Columns and dividers ─────────────────────────────────────────
        gsap.from(".ft-col", {
          y: 40,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: footer, start: "top 85%" },
        });
        gsap.from(".ft-line", {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 1.4,
          ease: "power3.inOut",
          stagger: 0.15,
          scrollTrigger: { trigger: footer, start: "top 85%" },
        });
        gsap.from(".ft-top", {
          scale: 0,
          rotation: -180,
          duration: 1,
          ease: "back.out(1.7)",
          scrollTrigger: { trigger: footer, start: "top 80%" },
        });
      });

      return () => {
        cleanups.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} data-nav-dark className="relative -mt-px overflow-hidden bg-zinc-950 text-zinc-400">
      <div className="mx-auto max-w-6xl px-6">
        <span className="ft-line block h-px w-full bg-white/10" />

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 sm:py-16 lg:grid-cols-[1.6fr_1fr_1fr_auto] lg:gap-10">
          {/* Brand */}
          <div className="ft-col col-span-2 flex flex-col gap-5 lg:col-span-1">
            <a href="#top" className="inline-flex items-center gap-2.5 text-white">
              <LogoMark className="h-8 w-8" />
              <span className="font-mono text-sm font-semibold">{site.name}</span>
            </a>
            <p className="max-w-xs text-sm leading-6 text-zinc-500">
              {site.role} building web and mobile products end to end, from data models to
              polished interfaces.
            </p>
            <p className="inline-flex items-center gap-2 font-mono text-xs text-zinc-500">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Open to new projects · {site.location}
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer" className="ft-col">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600">Navigation</p>
            <ul className="mt-5 flex flex-col gap-3">
              {navigation.map((link) => (
                <li key={link.href}>
                  <RollLink {...link} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Elsewhere */}
          <div className="ft-col">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600">Elsewhere</p>
            <ul className="mt-5 flex flex-col gap-3">
              {elsewhere.map((link) => (
                <li key={link.label}>
                  <RollLink {...link} />
                </li>
              ))}
            </ul>
          </div>

          {/* Back to top */}
          <div className="ft-col col-span-2 flex items-start lg:col-span-1 lg:justify-end">
            <button
              type="button"
              aria-label="Back to top"
              className="ft-top group relative grid h-20 w-20 place-items-center rounded-full text-white"
            >
              <svg viewBox="0 0 72 72" aria-hidden className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="36" cy="36" r={RING_RADIUS} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
                <circle
                  className="ft-ring"
                  cx="36"
                  cy="36"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgb(52 211 153)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white/5 transition-colors duration-300 group-hover:bg-emerald-400 group-hover:text-zinc-950">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5">
                  <path d="M8 13V3m0 0L4 7m4-4l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <span className="ft-line block h-px w-full bg-white/10" />

        <div className="ft-col flex flex-wrap items-center justify-between gap-3 py-6 font-mono text-xs text-zinc-600">
          <span>© {site.name}. All rights reserved.</span>
          <span>Designed &amp; built with Next.js and GSAP</span>
        </div>
      </div>
    </footer>
  );
}
