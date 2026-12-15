"use client";

import { Fragment, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { otherProjects, projects } from "@/app/data/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const COUNT = projects.length;
const pad = (n: number) => String(n).padStart(2, "0");

/** Where each card sticks: below the navbar, a step lower per card so the stack's edges show. */
const stickyTop = (i: number) => `calc(6rem + ${i} * 1rem)`;

function SplitChars({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="inline-block overflow-hidden whitespace-nowrap pb-[0.08em] align-bottom">
            {word.split("").map((char, c) => (
              <span key={c} className="pj-char inline-block">
                {char}
              </span>
            ))}
          </span>
        </span>
      ))}
    </>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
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

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const panels = gsap.utils.toArray<HTMLElement>(".pj-panel", section);
      const marks = gsap.utils.toArray<HTMLElement>(".pj-mark", section);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ── Heading: characters rise in ─────────────────────────────────
        gsap.from(".pj-char", {
          yPercent: 110,
          duration: 0.9,
          ease: "power4.out",
          stagger: 0.025,
          scrollTrigger: { trigger: ".pj-heading", start: "top 85%" },
        });
        gsap.from(".pj-intro-fade", {
          y: 24,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".pj-heading", start: "top 80%" },
        });

        // ── Stacked cards ───────────────────────────────────────────────
        // Each card sticks (CSS sticky) and the next one slides up over it. Triggers use the
        // non-sticky .pj-mark placed before each card, since a stuck element's own position
        // can't be measured reliably.
        panels.forEach((panel, i) => {
          const mark = marks[i];
          const sheet = panel.querySelector(".pj-sheet");
          const media = panel.querySelector(".pj-media");
          const texts = panel.querySelectorAll(".pj-text");

          // The screenshot settles from a zoom as its card rises into place.
          gsap.fromTo(
            media,
            { scale: 1.2 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: mark, start: "top bottom", end: "top 25%", scrub: true },
            }
          );
          gsap.from(texts, {
            y: 24,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.06,
            scrollTrigger: { trigger: mark, start: "top 70%" },
          });

          // While the next card covers this one, it sinks back: shrinks and darkens.
          const nextPanel = panels[i + 1];
          const nextMark = marks[i + 1];
          if (!nextPanel || !nextMark) return;
          const coveredBy = {
            trigger: nextMark,
            start: "top 75%",
            end: () => `top ${parseFloat(getComputedStyle(nextPanel).top) || 0}px`,
            scrub: true,
            invalidateOnRefresh: true,
          };
          gsap.to(sheet, { scale: 0.93, ease: "none", scrollTrigger: coveredBy });
          gsap.to(panel.querySelector(".pj-dim"), {
            opacity: 0.45,
            ease: "none",
            scrollTrigger: { ...coveredBy },
          });
        });

        gsap.from(".pj-end > *", {
          y: 30,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".pj-end", start: "top 85%" },
        });

        // Other work: rows slide up, divider lines draw across
        gsap.from(".pj-other-row", {
          y: 40,
          autoAlpha: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: ".pj-other", start: "top 80%" },
        });
        gsap.from(".pj-other-line", {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 1.2,
          ease: "power3.inOut",
          stagger: 0.12,
          scrollTrigger: { trigger: ".pj-other", start: "top 80%" },
        });
      });

      // Layout can shift once web fonts arrive.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  // ── "Visit site" bubble and card spotlight follow the cursor (mouse only) ──
  useEffect(() => {
    const section = sectionRef.current;
    const cursor = cursorRef.current;
    const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!section || !cursor || !hasHover) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const moveX = gsap.quickTo(cursor, "x", { duration: reduce ? 0 : 0.45, ease: "power3.out" });
    const moveY = gsap.quickTo(cursor, "y", { duration: reduce ? 0 : 0.45, ease: "power3.out" });
    const cleanups: (() => void)[] = [];

    section.querySelectorAll<HTMLElement>(".pj-link").forEach((link) => {
      const onEnter = (e: PointerEvent) => {
        gsap.set(cursor, { x: e.clientX, y: e.clientY });
        gsap.to(cursor, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(2)", overwrite: "auto" });
      };
      const onMove = (e: PointerEvent) => {
        moveX(e.clientX);
        moveY(e.clientY);
        const r = link.getBoundingClientRect();
        link.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
        link.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
      };
      const onLeave = () => {
        gsap.to(cursor, { scale: 0.3, autoAlpha: 0, duration: 0.25, ease: "power2.in", overwrite: "auto" });
      };
      link.addEventListener("pointerenter", onEnter);
      link.addEventListener("pointermove", onMove);
      link.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        link.removeEventListener("pointerenter", onEnter);
        link.removeEventListener("pointermove", onMove);
        link.removeEventListener("pointerleave", onLeave);
      });
    });

    // The bubble is fixed-position, so hide it if the page scrolls out from under it.
    const onScroll = () => {
      const hovered = section.querySelector(".pj-link:hover");
      if (!hovered) gsap.to(cursor, { autoAlpha: 0, scale: 0.3, duration: 0.2, overwrite: "auto" });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <section id="projects" ref={sectionRef} className="relative">
      {/* Cursor bubble (outside the scaled cards so `fixed` stays fixed) */}
      <div
        ref={cursorRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50 hidden [@media(hover:hover)_and_(pointer:fine)]:block"
        style={{ opacity: 0, visibility: "hidden", transform: "scale(0.3)" }}
      >
        <div className="-ml-12 -mt-12 flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-full bg-emerald-400 text-zinc-950 shadow-[0_20px_40px_-12px_rgba(16,185,129,0.6)]">
          <ArrowUpRight className="h-4 w-4" />
          <span className="text-xs font-semibold">Visit site</span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 pt-16 sm:pt-24">
        {/* Intro */}
        <header className="pj-heading flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="pj-intro-fade font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
              Selected work · {pad(COUNT)}
            </p>
            <h2 className="mt-4 text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl">
              <SplitChars text="Things I've" />
              <br />
              <span className="text-zinc-500">
                <SplitChars text="built & shipped." />
              </span>
            </h2>
          </div>
          <p className="pj-intro-fade max-w-sm text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Production platforms, mobile apps and brand sites — each one designed, built and
            deployed end to end.
          </p>
        </header>

        {/* Project cards: each sticks, and the next slides over it */}
        <div className="mt-12 flex flex-col sm:mt-16">
          {projects.map((project, i) => (
            <Fragment key={project.image}>
              <div aria-hidden className="pj-mark h-0" />
              <article
                className={`pj-panel sticky ${i < COUNT - 1 ? "mb-10 sm:mb-16" : ""}`}
                style={{ top: stickyTop(i) }}
              >
                <div className="pj-sheet relative origin-top overflow-hidden rounded-[2rem] border border-black/[.08] bg-[var(--background)] p-3 shadow-[0_-24px_60px_-36px_rgba(0,0,0,0.45)] will-change-transform sm:p-4 lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-10 dark:border-white/[.1] dark:shadow-[0_-24px_60px_-30px_rgba(0,0,0,0.9)]">
                  <div className="pj-card group relative aspect-[2000/1414] overflow-hidden rounded-[1.4rem] border border-black/[.06] bg-zinc-100 dark:border-white/[.08] dark:bg-zinc-900">
                    <div className="pj-media absolute inset-0">
                      <Image
                        src={project.image}
                        alt={`${project.title} — ${project.category}`}
                        fill
                        sizes="(min-width: 1024px) 680px, 100vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    </div>

                    {/* Hover: gradient + spotlight under the cursor */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/45 via-zinc-950/0 to-zinc-950/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255,255,255,0.16), transparent 60%)",
                      }}
                    />

                    {/* Status badge */}
                    <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/70 px-3 py-1 font-mono text-[11px] font-medium text-zinc-800 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/60 dark:text-zinc-200">
                      <span className="relative flex h-1.5 w-1.5">
                        {project.liveUrl && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/80 motion-reduce:hidden" />
                        )}
                        <span
                          className={`relative h-1.5 w-1.5 rounded-full ${project.liveUrl ? "bg-emerald-500" : "bg-amber-400"}`}
                        />
                      </span>
                      {project.liveUrl ? "Live" : "Case study"}
                    </span>

                    {/* Whole card links to the live site */}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${project.title}`}
                        className="pj-link absolute inset-0 z-10 rounded-[1.4rem] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400"
                      />
                    )}
                  </div>

                  <div className="relative flex flex-col px-2 pb-3 pt-5 sm:px-3 lg:px-0 lg:py-4 lg:pr-4">
                    {/* Outlined index */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute right-2 top-2 hidden select-none text-6xl sm:block font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(0,0,0,0.14)] lg:right-4 lg:top-4 lg:text-8xl dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.16)]"
                    >
                      {pad(i + 1)}
                    </span>
                    <p className="pj-text font-mono text-xs text-zinc-500">
                      {pad(i + 1)} / {pad(COUNT)} · {project.category}
                    </p>
                    <h3 className="pj-text mt-2 pr-16 text-2xl font-semibold tracking-tight text-[var(--foreground)] lg:text-3xl">
                      {project.title}
                    </h3>
                    <p className="pj-text mt-3 line-clamp-3 text-sm leading-6 text-zinc-600 lg:mt-4 lg:line-clamp-none dark:text-zinc-400">
                      {project.description}
                    </p>
                    <ul className="pj-text mt-4 flex flex-wrap gap-1.5">
                      {project.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-black/[.08] px-2 py-0.5 text-[11px] text-zinc-600 dark:border-white/[.1] dark:text-zinc-400"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pj-text group/link mt-5 inline-flex items-center gap-1.5 self-start text-sm font-medium text-[var(--foreground)] lg:mt-auto"
                      >
                        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover/link:bg-[length:100%_1px]">
                          Visit site
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                      </a>
                    )}
                  </div>

                  {/* Darkens as the next card covers this one */}
                  <div aria-hidden className="pj-dim pointer-events-none absolute inset-0 z-20 bg-zinc-950 opacity-0" />
                </div>
              </article>
            </Fragment>
          ))}
        </div>

        {/* End card */}
        <div className="pj-end mt-20 flex flex-col items-start gap-5 sm:mt-28 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">What&apos;s next</p>
            <p className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[var(--foreground)]">
              Your product could be the next one here.
            </p>
          </div>
          <a
            href="#contact"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]"
          >
            Start a project
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>

      {/* Other work */}
      <div className="pj-other mx-auto max-w-6xl px-6 pb-20 pt-20 sm:pb-28 sm:pt-24">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Other work</p>
        <ul className="mt-6">
          {otherProjects.map((project, i) => (
            <li key={project.title} className="group relative">
              <span className="pj-other-line absolute inset-x-0 top-0 h-px bg-black/[.1] dark:bg-white/[.12]" />
              {/* Hover wash rises from the bottom */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 top-px origin-bottom scale-y-0 bg-black/[.025] transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:scale-y-100 dark:bg-white/[.03]"
              />
              <div className="pj-other-row relative grid gap-3 py-7 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.8fr)] sm:items-baseline sm:gap-10">
                <h3 className="flex items-baseline gap-3 text-lg font-semibold tracking-tight text-[var(--foreground)]">
                  <span className="font-mono text-[11px] font-normal text-zinc-500 transition-colors dark:text-zinc-400 duration-300 group-hover:text-emerald-500">
                    {pad(COUNT + i + 1)}
                  </span>
                  <span className="transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] sm:group-hover:translate-x-2">
                    {project.title}
                  </span>
                </h3>
                <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {project.description}
                </p>
                <ul className="flex flex-wrap gap-1.5 sm:justify-end">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-black/[.08] px-2 py-0.5 font-mono text-[10px] text-zinc-500 transition-colors duration-300 group-hover:border-emerald-500/30 dark:border-white/[.1]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          <li aria-hidden className="relative">
            <span className="pj-other-line absolute inset-x-0 top-0 h-px bg-black/[.1] dark:bg-white/[.12]" />
          </li>
        </ul>
      </div>
    </section>
  );
}
