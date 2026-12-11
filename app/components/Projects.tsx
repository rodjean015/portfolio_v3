"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { otherProjects, projects } from "@/app/data/projects";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const COUNT = projects.length;
const pad = (n: number) => String(n).padStart(2, "0");

// Horizontal mode only runs on large screens for visitors who allow motion.
// Every layout class that belongs to it uses the `lg:motion-safe:` prefix to match.
const HORIZONTAL = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const VERTICAL = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";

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
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const titlesRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      const track = trackRef.current;
      if (!section || !pin || !track) return;

      const panels = gsap.utils.toArray<HTMLElement>(".pj-panel", section);
      const mm = gsap.matchMedia();

      // ── Heading: characters rise in (all motion-safe layouts) ──────────
      mm.add("(prefers-reduced-motion: no-preference)", () => {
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

      // ── Desktop: pinned horizontal gallery ─────────────────────────────
      mm.add(HORIZONTAL, () => {
        const distance = () => track.scrollWidth - window.innerWidth;
        let lastIndex = -1;

        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          onUpdate(this: gsap.core.Tween) {
            gsap.set(progressRef.current, { scaleX: this.progress() });

            // The counter follows whichever panel is closest to the viewport centre.
            const mid = window.innerWidth / 2;
            let index = 0;
            let best = Infinity;
            panels.forEach((panel, i) => {
              const r = panel.getBoundingClientRect();
              const d = Math.abs(r.left + r.width / 2 - mid);
              if (d < best) {
                best = d;
                index = i;
              }
            });

            if (index !== lastIndex && counterRef.current) {
              lastIndex = index;
              counterRef.current.textContent = pad(index + 1);
              gsap.fromTo(
                counterRef.current,
                { yPercent: 60, autoAlpha: 0 },
                { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out" }
              );
              gsap.to(titlesRef.current, {
                yPercent: (-100 / COUNT) * index,
                duration: 0.6,
                ease: "power3.inOut",
                overwrite: true,
              });
            }
          },
          scrollTrigger: {
            trigger: pin,
            pin: true,
            scrub: 1,
            start: "top top",
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
          },
        });

        panels.forEach((panel) => {
          const card = panel.querySelector(".pj-card");
          const media = panel.querySelector(".pj-media");
          const texts = panel.querySelectorAll(".pj-text");
          const number = panel.querySelector(".pj-number");

          // Giant outlined number drifts slower than the card
          gsap.fromTo(
            number,
            { xPercent: 60 },
            {
              xPercent: -40,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scroll,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );

          // Card grows and straightens as it slides into view
          gsap.fromTo(
            card,
            { scale: 0.82, rotation: 2.5, autoAlpha: 0.4 },
            {
              scale: 1,
              rotation: 0,
              autoAlpha: 1,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scroll,
                start: "left right",
                end: "left 45%",
                scrub: true,
              },
            }
          );

          // Image drifts inside its frame for depth
          gsap.fromTo(
            media,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scroll,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );

          gsap.from(texts, {
            y: 28,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: {
              trigger: panel,
              containerAnimation: scroll,
              start: "left 65%",
              toggleActions: "play none none reverse",
            },
          });
        });

        gsap.fromTo(
          ".pj-end",
          { x: 120, autoAlpha: 0 },
          {
            x: 0,
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".pj-end",
              containerAnimation: scroll,
              start: "left right",
              end: "left 65%",
              scrub: true,
            },
          }
        );
      });

      // ── Mobile / tablet: clip-path reveals ─────────────────────────────
      mm.add(VERTICAL, () => {
        panels.forEach((panel) => {
          const card = panel.querySelector(".pj-card");
          const media = panel.querySelector(".pj-media");
          const texts = panel.querySelectorAll(".pj-text");

          gsap.fromTo(
            card,
            { clipPath: "inset(12% 8% 12% 8% round 24px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 24px)",
              ease: "none",
              scrollTrigger: { trigger: card, start: "top 92%", end: "top 45%", scrub: true },
            }
          );
          gsap.fromTo(
            media,
            { scale: 1.25 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom 40%", scrub: true },
            }
          );
          gsap.from(texts, {
            y: 24,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: { trigger: panel, start: "top 70%" },
          });
          gsap.fromTo(
            panel.querySelector(".pj-number"),
            { yPercent: 40 },
            {
              yPercent: -30,
              ease: "none",
              scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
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
      {/* Cursor bubble (outside the pinned/transformed track so `fixed` stays fixed) */}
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

      <div
        ref={pinRef}
        className="relative lg:motion-safe:h-svh lg:motion-safe:overflow-hidden"
      >
        <div
          ref={trackRef}
          className="mx-auto flex max-w-6xl flex-col gap-16 px-6 py-16 will-change-transform sm:gap-24 sm:py-24 lg:motion-safe:mx-0 lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:max-w-none lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-20 lg:motion-safe:py-0 lg:motion-safe:pl-[max(1.5rem,calc((100vw_-_72rem)/2_+_1.5rem))] lg:motion-safe:pr-[12vw] lg:motion-safe:pt-16"
        >
          {/* Intro */}
          <header className="pj-heading flex max-w-md shrink-0 flex-col lg:motion-safe:w-[26rem]">
            <p className="pj-intro-fade font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
              Selected work · {pad(COUNT)}
            </p>
            <h2 className="mt-4 text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl">
              <SplitChars text="Things I've" />
              <br />
              <span className="text-zinc-400 dark:text-zinc-500">
                <SplitChars text="built & shipped." />
              </span>
            </h2>
            <p className="pj-intro-fade mt-6 text-base leading-7 text-zinc-600 dark:text-zinc-400">
              Production platforms, mobile apps and brand sites — each one designed, built and
              deployed end to end.
            </p>
            <p className="pj-intro-fade mt-8 hidden items-center gap-3 font-mono text-xs text-zinc-500 lg:motion-safe:flex">
              <span className="h-px w-10 bg-zinc-400" />
              Keep scrolling
            </p>
          </header>

          {/* Project panels */}
          {projects.map((project, i) => (
            <article
              key={project.image}
              className="pj-panel relative isolate flex shrink-0 flex-col gap-6 lg:motion-safe:w-[min(58vw,calc((100svh_-_21rem)_*_1.414))]"
            >
              {/* Giant outlined index behind the card */}
              <span
                aria-hidden
                className="pj-number pointer-events-none absolute -top-[0.62em] right-2 -z-10 select-none text-[7rem] font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(0,0,0,0.12)] sm:text-[10rem] dark:[-webkit-text-stroke:1px_rgba(255,255,255,0.14)]"
              >
                {pad(i + 1)}
              </span>

              <div className="pj-card group relative aspect-[2000/1414] overflow-hidden rounded-3xl border border-black/[.08] bg-zinc-100 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.35)] dark:border-white/[.1] dark:bg-zinc-900">
                <div className="pj-media absolute inset-y-0 -left-[8%] w-[116%]">
                  <Image
                    src={project.image}
                    alt={`${project.title} — ${project.category}`}
                    fill
                    sizes="(min-width: 1024px) 60vw, 100vw"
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
                    className="pj-link absolute inset-0 z-10 rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400"
                  />
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_1.3fr] sm:gap-8">
                <div>
                  <p className="pj-text font-mono text-xs text-zinc-500">{project.category}</p>
                  <h3 className="pj-text mt-1.5 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
                    {project.title}
                  </h3>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pj-text group/link mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground)]"
                    >
                      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover/link:bg-[length:100%_1px]">
                        Visit site
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                    </a>
                  )}
                </div>
                <div>
                  <p className="pj-text text-sm lg:motion-safe:line-clamp-3 leading-6 text-zinc-600 dark:text-zinc-400">
                    {project.description}
                  </p>
                  <ul className="pj-text mt-3 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-black/[.08] px-2 py-0.5 text-[11px] text-zinc-600 dark:border-white/[.1] dark:text-zinc-400"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}

          {/* End card */}
          <div className="pj-end flex shrink-0 flex-col items-start gap-5 lg:motion-safe:w-[22rem]">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">What&apos;s next</p>
            <p className="text-3xl font-semibold leading-tight tracking-tight text-[var(--foreground)]">
              Your product could be the next one here.
            </p>
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]"
            >
              Start a project
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        {/* Progress HUD (horizontal mode only) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-8 hidden lg:motion-safe:block">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 font-mono text-xs text-zinc-500">
            <span className="inline-flex overflow-hidden">
              <span ref={counterRef} className="inline-block text-[var(--foreground)]">
                01
              </span>
            </span>
            {/* Current project name rolls with the counter */}
            <span className="relative h-4 w-32 overflow-hidden">
              <span ref={titlesRef} className="absolute inset-x-0 top-0 flex flex-col">
                {projects.map((project) => (
                  <span key={project.image} className="h-4 truncate leading-4 text-zinc-500">
                    {project.title}
                  </span>
                ))}
              </span>
            </span>
            <span className="relative h-px flex-1 bg-black/[.1] dark:bg-white/[.12]">
              <span
                ref={progressRef}
                className="absolute inset-0 origin-left scale-x-0 bg-[var(--foreground)]"
              />
            </span>
            <span>{pad(COUNT)}</span>
          </div>
        </div>
      </div>

      {/* Other work */}
      <div className="pj-other mx-auto max-w-6xl px-6 pb-20 pt-8 sm:pb-28 lg:motion-safe:pt-24">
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
                  <span className="font-mono text-[11px] font-normal text-zinc-400 transition-colors duration-300 group-hover:text-emerald-500">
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
