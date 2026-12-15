"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { pauseWhenOffscreen } from "@/app/lib/motion";
import { useGSAP } from "@gsap/react";
import { skills } from "@/app/data/skills";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const pad = (n: number) => String(n).padStart(2, "0");

// Every unique tool, split across two ticker rows.
const allSkills = [...new Set(skills.flatMap((s) => s.items))];
const half = Math.ceil(allSkills.length / 2);
const rows = [allSkills.slice(0, half), allSkills.slice(half)];

/** Line icons per category (24×24, stroked with currentColor). */
const icons: Record<string, React.ReactNode> = {
  Frontend: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M3 9h18M6.5 6.5h.01M9 6.5h.01M9 14l-2 1.5L9 17M15 14l2 1.5-2 1.5M13 13l-2 5" />
    </>
  ),
  Backend: (
    <>
      <rect x="3.5" y="4" width="17" height="7" rx="2" />
      <rect x="3.5" y="13" width="17" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
    </>
  ),
  Data: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
      <path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" />
    </>
  ),
  Infrastructure: (
    <path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 8.5a5 5 0 0 1-.5 10H7ZM12 12v4M10 14h4" />
  ),
  Mobile: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 5h3M11 18.5h2" />
    </>
  ),
  Tools: (
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.2-.4-.4-2.2 2.9-2.3Z" />
  ),
  "Machine Learning": (
    <>
      <circle cx="5" cy="7" r="2" />
      <circle cx="5" cy="17" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="6" r="2" />
      <circle cx="19" cy="18" r="2" />
      <path d="M7 7.6l3.2 3.3M7 16.4l3.2-3.3M13.8 11l3.5-3.6M13.8 13l3.5 3.6" />
    </>
  ),
};

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {icons[name] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}

/** Bento layout: these categories get a double-width card on large screens. */
// 7 categories + the summary card: four wide cards fill four rows of three exactly.
const WIDE = new Set(["Frontend", "Infrastructure", "Machine Learning", "Tools"]);

function Ticker({ items, outline }: { items: string[]; outline?: boolean }) {
  // Rendered twice so the loop can wrap seamlessly at -50%.
  const sequence = [...items, ...items];
  return (
    <div className="sk-row flex w-max items-center whitespace-nowrap will-change-transform">
      {sequence.map((item, i) => (
        <span key={i} aria-hidden={i >= items.length} className="flex items-center">
          <span
            className={`px-6 text-5xl font-semibold tracking-[-0.03em] sm:text-7xl ${
              outline
                ? "text-transparent [-webkit-text-stroke:1px_var(--color-zinc-400)] dark:[-webkit-text-stroke:1px_var(--color-zinc-600)]"
                : "text-[var(--foreground)]"
            }`}
          >
            {item}
          </span>
          <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0 text-emerald-500 sm:h-6 sm:w-6">
            <path
              d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"
              fill="currentColor"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Heading: lines rise out of a mask ──────────────────────────────
        SplitText.create(".sk-heading", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
              scrollTrigger: { trigger: ".sk-heading", start: "top 85%" },
            }),
        });

        gsap.from(".sk-fade", {
          y: 20,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".sk-heading", start: "top 85%" },
        });

        // ── Ticker: loops forever, speeds up and flips with scroll ─────────
        const loops = gsap.utils.toArray<HTMLElement>(".sk-row", section).map((row, i) =>
          gsap.fromTo(
            row,
            { xPercent: i % 2 ? -50 : 0 },
            { xPercent: i % 2 ? 0 : -50, duration: 40, ease: "none", repeat: -1 }
          )
        );

        pauseWhenOffscreen(".sk-ticker", loops);

        let direction = 1;
        ScrollTrigger.create({
          trigger: ".sk-ticker",
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            direction = self.direction;
            const boost = Math.min(Math.abs(self.getVelocity()) / 250, 8);
            loops.forEach((loop) => {
              gsap.killTweensOf(loop);
              loop.timeScale(direction * (1 + boost));
              gsap.to(loop, { timeScale: direction, duration: 1.2, ease: "power2.out" });
            });
          },
        });

        // Slight skew while scrolling fast
        const skewTo = gsap.quickTo(".sk-row", "skewX", { duration: 0.5, ease: "power3.out" });
        // onUpdate stops firing when scrolling stops, so straighten up shortly after.
        const settle = gsap.delayedCall(0.12, () => skewTo(0)).pause();
        ScrollTrigger.create({
          trigger: ".sk-ticker",
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            skewTo(gsap.utils.clamp(-8, 8, self.getVelocity() / -300));
            settle.restart(true);
          },
          onToggle: () => skewTo(0),
        });

        // ── Cards: tumble in as a batch, then decode titles & chips ────────
        gsap.set(".sk-card", { autoAlpha: 0, y: 70, rotationX: -40, transformOrigin: "50% 100%" });

        ScrollTrigger.batch(".sk-card", {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              rotationX: 0,
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
            });

            (batch as HTMLElement[]).forEach((card, i) => {
              const delay = 0.25 + i * 0.1;
              const title = card.querySelector<HTMLElement>(".sk-title");
              const count = card.querySelector<HTMLElement>(".sk-count");

              if (title) {
                gsap.to(title, {
                  delay,
                  duration: 1.1,
                  scrambleText: {
                    text: title.dataset.text ?? title.textContent ?? "",
                    chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
                    speed: 0.6,
                  },
                });
              }
              if (count) {
                gsap.from(count, {
                  delay,
                  textContent: 0,
                  duration: 1,
                  ease: "power2.out",
                  snap: { textContent: 1 },
                  onUpdate: () => {
                    count.textContent = pad(Number(count.textContent));
                  },
                });
              }
              const chips = card.querySelectorAll(".sk-chip");
              if (chips.length) {
                gsap.from(chips, {
                  delay: delay + 0.15,
                  scale: 0.6,
                  autoAlpha: 0,
                  duration: 0.5,
                  ease: "back.out(2.2)",
                  stagger: 0.05,
                });
              }
              const bar = card.querySelector(".sk-bar");
              if (bar) {
                gsap.from(bar, {
                  delay,
                  scaleX: 0,
                  transformOrigin: "0% 50%",
                  duration: 1.2,
                  ease: "power3.inOut",
                });
              }
              const icon = card.querySelector(".sk-icon");
              if (icon) {
                gsap.from(icon, { delay, scale: 0, rotation: -90, duration: 0.8, ease: "back.out(2)" });
              }
              const total = card.querySelector<HTMLElement>(".sk-total");
              if (total) {
                const counter = { value: 0 };
                gsap.to(counter, {
                  value: allSkills.length,
                  delay,
                  duration: 1.6,
                  ease: "power2.out",
                  onUpdate: () => {
                    total.textContent = String(Math.round(counter.value));
                  },
                });
              }
            });
          },
        });
      });

      // ── Cursor spotlight on every card (all motion settings) ─────────────
      const cards = gsap.utils.toArray<HTMLElement>(".sk-card", section);
      const onMove = (e: PointerEvent) => {
        cards.forEach((card) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--x", `${e.clientX - r.left}px`);
          card.style.setProperty("--y", `${e.clientY - r.top}px`);
        });
      };
      const grid = section.querySelector<HTMLElement>(".sk-grid");
      grid?.addEventListener("pointermove", onMove);
      const cleanups: (() => void)[] = [() => grid?.removeEventListener("pointermove", onMove)];

      // ── Gentle 3D tilt toward the cursor (mouse/trackpad, motion allowed) ──
      const canTilt =
        window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (canTilt) {
        cards.forEach((card) => {
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
          const tilt = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 6);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
          };
          const reset = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener("pointermove", tilt);
          card.addEventListener("pointerleave", reset);
          cleanups.push(() => {
            card.removeEventListener("pointermove", tilt);
            card.removeEventListener("pointerleave", reset);
          });
        });
      }

      return () => {
        cleanups.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section id="skills" ref={sectionRef} className="relative overflow-hidden py-20 sm:py-28">
      {/* Header */}
      <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <p className="sk-fade font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
            Toolkit · {pad(allSkills.length)} technologies
          </p>
          <h2 className="sk-heading mt-4 text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl">
            The stack I reach for, <span className="text-zinc-500">front to back.</span>
          </h2>
        </div>
        <p className="sk-fade max-w-md text-base leading-7 text-zinc-600 lg:justify-self-end dark:text-zinc-400">
          From pixel-level UI to databases, cloud infrastructure and machine learning: the tools I
          use to take a product from idea to production.
        </p>
      </div>

      {/* Ticker */}
      <div
        className="sk-ticker relative mt-14 sm:mt-20 flex flex-col gap-4 py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
        aria-label={`Technologies: ${allSkills.join(", ")}`}
        role="img"
      >
        {rows.map((items, i) => (
          <Ticker key={i} items={items} outline={i % 2 === 1} />
        ))}
      </div>

      {/* Category cards: bento grid */}
      <div className="sk-grid group/grid mx-auto mt-14 grid max-w-6xl gap-4 px-6 [perspective:1200px] sm:mt-20 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group, i) => (
          <article
            key={group.category}
            className={`sk-card group relative overflow-hidden rounded-3xl border border-black/[.08] bg-zinc-50/60 p-7 transition-colors duration-300 hover:border-black/[.16] dark:border-white/[.08] dark:bg-white/[.02] dark:hover:border-white/[.18] ${
              WIDE.has(group.category) ? "lg:col-span-2" : ""
            }`}
          >
            {/* Spotlight that follows the cursor */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), rgba(16,185,129,0.13), transparent 45%)",
              }}
            />
            {/* Border glow: lights up near the cursor on every card at once */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-3xl p-px opacity-0 transition-opacity duration-500 group-hover/grid:opacity-100"
              style={{
                background:
                  "radial-gradient(260px circle at var(--x, 50%) var(--y, 50%), rgba(16,185,129,0.7), transparent 60%)",
                WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
              }}
            />
            {/* Oversized faint icon as a watermark */}
            <CategoryIcon
              name={group.category}
              className="pointer-events-none absolute -bottom-8 -right-8 h-44 w-44 text-black/[.035] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-2 group-hover:-translate-y-2 group-hover:-rotate-6 dark:text-white/[.04]"
            />

            <div className="relative flex items-start justify-between gap-4">
              <span className="sk-icon grid h-11 w-11 place-items-center rounded-2xl border border-black/[.08] bg-[var(--background)] text-[var(--foreground)] shadow-[0_6px_16px_-8px_rgba(0,0,0,0.25)] dark:border-white/[.1]">
                <CategoryIcon
                  name={group.category}
                  className="h-5 w-5 transition-colors duration-300 group-hover:text-emerald-500"
                />
              </span>
              <span className="font-mono text-xs text-zinc-500">
                {pad(i + 1)} · <span className="sk-count text-[var(--foreground)]">{pad(group.items.length)}</span> tools
              </span>
            </div>

            <h3
              className="sk-title relative mt-8 font-mono text-lg font-semibold uppercase tracking-tight text-[var(--foreground)]"
              data-text={group.category}
            >
              {group.category}
            </h3>
            <span className="sk-bar relative mt-3 block h-px w-full bg-gradient-to-r from-emerald-500/70 via-black/[.12] to-transparent dark:via-white/[.14]" />
            <p className="relative mt-4 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">{group.blurb}</p>

            <ul className="relative mt-6 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item} className="sk-chip">
                  <span className="group/chip flex items-center gap-1.5 rounded-full border border-black/[.08] bg-[var(--background)] px-3 py-1 text-xs font-medium text-zinc-700 transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:text-[var(--foreground)] dark:border-white/[.1] dark:text-zinc-300">
                    <span className="h-1 w-1 rounded-full bg-zinc-300 transition-colors duration-200 group-hover/chip:bg-emerald-500 dark:bg-zinc-600" />
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}

        {/* Summary card */}
        <article className="sk-card group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-zinc-950 p-7 text-white dark:bg-white dark:text-zinc-950">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/30 blur-3xl transition-transform duration-700 group-hover:scale-125"
          />
          <p className="relative font-mono text-xs uppercase tracking-[0.2em] text-white/50 dark:text-zinc-600">
            In total
          </p>
          <div className="relative mt-10">
            <p className="flex items-start text-7xl font-semibold leading-none tracking-[-0.05em]">
              <span className="sk-total tabular-nums">{allSkills.length}</span>
              <span className="ml-1 text-3xl text-emerald-400 dark:text-emerald-500">+</span>
            </p>
            <p className="mt-3 max-w-[16rem] text-sm leading-6 text-white/60 dark:text-zinc-600">
              technologies across {skills.length} disciplines, used in real, shipped products.
            </p>
          </div>
          <a
            href="#projects"
            className="relative mt-8 inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition-transform duration-300 hover:-translate-y-0.5 dark:bg-zinc-950 dark:text-white"
          >
            See them in production
            <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5">
              <path d="M3 8h10m0 0L9 4m4 4l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </article>
      </div>
    </section>
  );
}
