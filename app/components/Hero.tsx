"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { projects } from "@/app/data/projects";
import { skills } from "@/app/data/skills";
import { site } from "@/app/data/site";
import { onLoaderDone } from "@/app/lib/loader";
import { pauseWhenOffscreen } from "@/app/lib/motion";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

const AUTOPLAY_SECONDS = 5;
const COUNT = projects.length;

const headline = [
  { text: "Building web & mobile", muted: false, highlight: null },
  { text: "products that", muted: true, highlight: "ship." },
];

/** `count` stats tick up from zero during the intro. */
const stats = [
  { value: `${site.yearsExperience}+`, count: site.yearsExperience, suffix: "+", label: "Years shipping" },
  { value: String(COUNT), count: COUNT, suffix: "", label: "Featured launches" },
  { value: "Full-stack", count: null, suffix: "", label: "Web & mobile" },
];

/** Every technology from the skills list, once each, for the marquee. */
const stack = [...new Set(skills.flatMap((s) => s.items))];

/**
 * Where a card sits in the fanned deck: 0 is the front card. Cards pivot on their bottom
 * edge, so the ones behind peek out to the upper left.
 */
function deckPosition(depth: number) {
  return {
    x: -depth * 12,
    y: -depth * 18,
    xPercent: 0,
    scale: 1 - depth * 0.05,
    rotation: -depth * 3,
    autoAlpha: depth < 3 ? 1 : 0,
    zIndex: COUNT - depth,
  };
}

/** Off to the right, where the front card is thrown (and where it returns from going back). */
const THROWN = { xPercent: 115, y: -40, rotation: 14, scale: 1 };

/** The front card's image slowly zooms out while it's showing. */
function drift(card: HTMLElement) {
  const img = card.querySelector("img");
  if (!img) return;
  gsap.fromTo(
    img,
    { scale: 1.08 },
    { scale: 1, duration: AUTOPLAY_SECONDS + 1.5, ease: "sine.out", overwrite: true }
  );
}

const depthOf = (index: number, active: number) => (index - active + COUNT) % COUNT;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  // Autoplay can be paused by the user (WCAG 2.2.2) and holds while keyboard focus is in the controls.
  const [paused, setPaused] = useState(false);
  const [focusHeld, setFocusHeld] = useState(false);
  const halted = paused || focusHeld;
  const haltedRef = useRef(halted);
  const marqueeRef = useRef<gsap.core.Tween | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const autoplay = useRef<gsap.core.Tween | null>(null);
  const prevActive = useRef(0);

  // ── Intro + ambient motion ─────────────────────────────────────────────
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const cards = cardRefs.current.filter((c): c is HTMLDivElement => c !== null);

      cards.forEach((card, i) => {
        const depth = depthOf(i, 0);
        gsap.set(card, deckPosition(depth));
        gsap.set(card.querySelector(".card-shade"), { opacity: depth * 0.18 });
      });

      // Paused until the loading screen hands over.
      const tl = gsap
        .timeline({ paused: true, defaults: { ease: "power3.out" } })
        .set(section, { autoAlpha: 1 })
        .from(".hero-word", { yPercent: 115, duration: 1, stagger: 0.06, ease: "power4.out" })
        // Copy fades up alongside the headline (not after it): the paragraph is the LCP element
        .from(".hero-fade", { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.25)
        // Cards are dealt in from the right, back of the deck first.
        .from(
          cards,
          {
            xPercent: 60,
            y: 60,
            rotation: 18,
            autoAlpha: 0,
            duration: 1.1,
            stagger: { each: 0.1, from: "end" },
            ease: "power4.out",
          },
          0.35
        )
        .from(".hero-caption", { y: 14, autoAlpha: 0, duration: 0.6 }, "-=0.6")
        .from(
          ".hero-chip",
          { scale: 0.6, autoAlpha: 0, duration: 0.7, ease: "back.out(2)" },
          "-=0.4"
        )
        .from(".hero-marquee", { autoAlpha: 0, y: 20, duration: 0.8 }, "-=0.5")
        // Underline under "ship." draws itself once the words are up
        .fromTo(
          ".hero-swash",
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 0.9, ease: "power2.inOut" },
          0.9
        );

      // Numeric stats count up from zero alongside the fade-in.
      section.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const suffix = el.dataset.suffix ?? "";
        const counter = { value: 0 };
        tl.to(
          counter,
          {
            value: end,
            duration: 1.4,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = `${Math.round(counter.value)}${suffix}`;
            },
          },
          0.7
        );
      });

      if (prefersReducedMotion()) {
        tl.progress(1);
        return;
      }

      const stopWaiting = onLoaderDone(() => {
        tl.play();
        if (cards[0]) drift(cards[0]);
      });

      // Tech stack marquee
      const marquee = gsap.to(".hero-marquee-track", { xPercent: -50, duration: 45, ease: "none", repeat: -1 });
      marqueeRef.current = marquee;

      // Floating "live" badge bobs gently
      const chipFloat = gsap.to(".hero-chip-float", {
        y: -8,
        duration: 2.4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      // Parallax as the hero scrolls away (desktop only)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const scrub = { trigger: section, start: "top top", end: "bottom top", scrub: true };
        gsap.fromTo(
          ".hero-copy",
          { y: 0, opacity: 1 },
          { y: -70, opacity: 0.25, ease: "none", immediateRender: false, scrollTrigger: scrub }
        );
        gsap.fromTo(
          ".hero-deck",
          { y: 0 },
          { y: -130, ease: "none", immediateRender: false, scrollTrigger: { ...scrub } }
        );
      });

      const blobs = gsap.to(".hero-blob", {
        x: "random(-60, 60)",
        y: "random(-40, 40)",
        scale: "random(0.9, 1.15)",
        duration: 9,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        repeatRefresh: true,
      });

      // Ambient loops stop while the hero is scrolled out of view
      pauseWhenOffscreen(section, [marquee, chipFloat, blobs]);

      return () => {
        stopWaiting();
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  // ── Swipe the deck on touch screens ────────────────────────────────────
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let startX = 0;
    let startY = 0;
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      // Horizontal swipes only, so vertical page scrolling is unaffected.
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      setActive((a) => (a + (dx < 0 ? 1 : COUNT - 1)) % COUNT);
    };
    stage.addEventListener("touchstart", onStart, { passive: true });
    stage.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      stage.removeEventListener("touchstart", onStart);
      stage.removeEventListener("touchend", onEnd);
    };
  }, []);

  // ── 3D tilt + pause on hover (mouse/trackpad only) ─────────────────────
  useEffect(() => {
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!stage || !tilt || !hasHover || prefersReducedMotion()) return;

    const rotateX = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3.out" });
    const rotateY = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rotateY(px * 10);
      rotateX(-py * 8);
    };
    const onEnter = () => autoplay.current?.pause();
    const onLeave = () => {
      rotateX(0);
      rotateY(0);
      if (!haltedRef.current) autoplay.current?.resume();
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerenter", onEnter);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerenter", onEnter);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // ── Cursor spotlight + magnetic buttons (mouse/trackpad only) ──────────
  useEffect(() => {
    const section = sectionRef.current;
    const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!section || !hasHover || prefersReducedMotion()) return;
    const cleanups: (() => void)[] = [];

    const spot = section.querySelector<HTMLElement>(".hero-spot");
    if (spot) {
      const spotX = gsap.quickTo(spot, "x", { duration: 0.9, ease: "power3.out" });
      const spotY = gsap.quickTo(spot, "y", { duration: 0.9, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const rect = section.getBoundingClientRect();
        spotX(e.clientX - rect.left);
        spotY(e.clientY - rect.top);
      };
      const onEnter = () => gsap.to(spot, { opacity: 1, duration: 0.6 });
      const onLeave = () => gsap.to(spot, { opacity: 0, duration: 0.6 });
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerenter", onEnter);
      section.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerenter", onEnter);
        section.removeEventListener("pointerleave", onLeave);
      });
    }

    section.querySelectorAll<HTMLElement>(".hero-magnet").forEach((magnet) => {
      const x = gsap.quickTo(magnet, "x", { duration: 0.5, ease: "power3.out" });
      const y = gsap.quickTo(magnet, "y", { duration: 0.5, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const rect = magnet.getBoundingClientRect();
        x((e.clientX - rect.left - rect.width / 2) * 0.3);
        y((e.clientY - rect.top - rect.height / 2) * 0.4);
      };
      const onLeave = () => {
        x(0);
        y(0);
      };
      magnet.addEventListener("pointermove", onMove);
      magnet.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        magnet.removeEventListener("pointermove", onMove);
        magnet.removeEventListener("pointerleave", onLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  // ── Shuffle the deck when the active project changes ───────────────────
  useEffect(() => {
    const prev = prevActive.current;
    if (prev === active) return;
    prevActive.current = active;

    const reduced = prefersReducedMotion();
    // Forward (next, or a short jump ahead) throws the front card away; backward brings one back.
    const forward = (active - prev + COUNT) % COUNT <= COUNT / 2;

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const depth = depthOf(i, active);
      const target = deckPosition(depth);
      const shade = card.querySelector(".card-shade");
      const img = card.querySelector("img");
      gsap.killTweensOf(card);

      if (reduced) {
        gsap.set(card, target);
        gsap.set(shade, { opacity: depth * 0.18 });
        return;
      }

      if (forward && i === prev) {
        // The old front card is thrown off to the right, then rejoins at the back.
        gsap
          .timeline()
          .set(card, { zIndex: COUNT + 1 })
          .to(card, { ...THROWN, duration: 0.6, ease: "power3.in" })
          .to(card, { autoAlpha: 0, duration: 0.2 }, "-=0.2")
          .set(card, target)
          .set(card, { autoAlpha: 0 })
          .set(img, { scale: 1 })
          .set(shade, { opacity: depth * 0.18 })
          .to(card, { autoAlpha: target.autoAlpha, duration: 0.4, ease: "power2.out" });
      } else if (!forward && i === active) {
        // Going back: the card returns from the right and lands on top.
        gsap.set(shade, { opacity: 0 });
        gsap.fromTo(
          card,
          { ...THROWN, autoAlpha: 0, zIndex: COUNT + 1 },
          {
            ...target,
            zIndex: COUNT + 1,
            duration: 0.75,
            ease: "power3.out",
            onComplete: () => {
              gsap.set(card, { zIndex: target.zIndex });
            },
          }
        );
      } else {
        gsap.set(card, { zIndex: target.zIndex });
        gsap.to(card, { ...target, duration: 0.8, delay: forward ? 0.15 : 0, ease: "power3.out" });
        gsap.to(shade, { opacity: depth * 0.18, duration: 0.8, delay: forward ? 0.15 : 0 });
      }
    });

    const front = cardRefs.current[active];
    if (front && !reduced) drift(front);

    const caption = captionRef.current;
    if (caption) {
      gsap.fromTo(
        caption.querySelectorAll(".cap"),
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.05, ease: "power3.out", delay: 0.2 }
      );
    }
  }, [active]);

  // Autoplay starts only once the loading screen is gone.
  useEffect(() => onLoaderDone(() => setReady(true)), []);

  // ── Autoplay, driven by the active progress bar ────────────────────────
  useEffect(() => {
    barRefs.current.forEach((bar) => bar && gsap.set(bar, { scaleX: 0 }));
    const bar = barRefs.current[active];
    if (!bar || !ready) return;
    if (prefersReducedMotion()) {
      gsap.set(bar, { scaleX: 1 });
      return;
    }

    const tween = gsap.fromTo(
      bar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: AUTOPLAY_SECONDS,
        ease: "none",
        onComplete: () => setActive((a) => (a + 1) % COUNT),
      }
    );
    autoplay.current = tween;
    if (haltedRef.current) tween.pause();
    return () => {
      tween.kill();
    };
  }, [active, ready]);

  // Pause/resume the slideshow (and the stack marquee, for the user's pause button).
  useEffect(() => {
    haltedRef.current = halted;
    if (halted) autoplay.current?.pause();
    else autoplay.current?.resume();
  }, [halted]);
  useEffect(() => {
    marqueeRef.current?.timeScale(paused ? 0 : 1);
  }, [paused]);

  const current = projects[active];

  return (
    <section
      id="top"
      ref={sectionRef}
      className="invisible relative isolate overflow-hidden"
    >
      {/* Background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-grid absolute inset-0" />
        <div className="hero-blob absolute will-change-transform -top-24 right-[8%] h-[420px] w-[420px] rounded-full bg-emerald-400/20 blur-[110px] dark:bg-emerald-500/15" />
        <div className="hero-blob absolute will-change-transform bottom-0 left-[-6%] h-[360px] w-[360px] rounded-full bg-sky-400/15 blur-[110px] dark:bg-sky-500/10" />
        {/* Cursor spotlight, centred on the pointer via x/y */}
        <div className="hero-spot absolute left-0 top-0 -ml-[260px] -mt-[260px] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.13),transparent_65%)] opacity-0" />
      </div>

      <div className="flex min-h-[calc(100svh-4rem)] flex-col">
        <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 pb-12 pt-10 sm:gap-16 sm:pb-16 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pt-8">
          {/* Copy */}
          <div className="hero-copy flex min-w-0 flex-col items-start">
            {/* Intro pill */}
            <div className="hero-fade mt-6 inline-flex items-center gap-3 rounded-full border border-black/[.08] bg-white/70 py-1.5 pl-1.5 pr-4 shadow-[0_6px_20px_-10px_rgba(0,0,0,0.2)] backdrop-blur-md dark:border-white/[.1] dark:bg-white/[.04]">
              <span className="relative shrink-0">
                <Image
                  src="/profile-pic.png"
                  alt={site.name}
                  width={36}
                  height={36}
                  preload
                  className="h-9 w-9 rounded-full bg-zinc-100 object-cover object-top ring-1 ring-black/[.06]"
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70 motion-reduce:hidden" />
                  <span className="relative h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-950" />
                </span>
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-semibold text-[var(--foreground)]">
                  Hi, I&apos;m {site.name.split(" ")[0]}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                  {site.role} · {site.location}
                </span>
              </span>
            </div>

            <h1 className="mt-4 text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.035em] text-[var(--foreground)] sm:text-5xl xl:text-[3.4rem]">
              {headline.map((line) => (
                <span
                  key={line.text}
                  className={`block [text-wrap:balance] ${line.muted ? "text-zinc-500" : ""}`}
                >
                  {line.text.split(" ").map((word, i) => (
                    <span key={i}>
                      {i > 0 && " "}
                      <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                        <span className="hero-word inline-block">{word}</span>
                      </span>
                    </span>
                  ))}
                  {line.highlight && (
                    <>
                      {" "}
                      <span className="relative inline-block align-bottom">
                        <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                          <span className="hero-word inline-block bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 bg-clip-text pr-[0.04em] text-transparent">
                            {line.highlight}
                          </span>
                        </span>
                        {/* Hand-drawn underline */}
                        <svg
                          viewBox="0 0 120 14"
                          preserveAspectRatio="none"
                          aria-hidden
                          className="absolute -bottom-[0.14em] left-0 h-[0.3em] w-[92%] overflow-visible"
                        >
                          <path
                            className="hero-swash"
                            d="M3 9.5C28 4 62 2.5 117 6.5"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="4"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      </span>
                    </>
                  )}
                </span>
              ))}
            </h1>

            <p className="hero-fade mt-6 max-w-md text-base leading-7 text-zinc-600 dark:text-zinc-400">
              I design and build reliable products end to end — from data models and real-time
              backends to polished interfaces on the web and in your pocket.
            </p>

            <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
              {/* Magnet wrappers move with the cursor; the links keep their own CSS transitions. */}
              <span className="hero-magnet inline-flex">
                <a
                  href="#projects"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] transition-[opacity,transform] hover:opacity-95 active:scale-[0.97]"
                >
                  {/* Sheen sweeps across on hover */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[300%]"
                  />
                  View my work
                  <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-[var(--background)]/15">
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3 w-3 transition-transform duration-300 group-hover:translate-y-0.5">
                      <path d="M8 3v10m0 0l4-4m-4 4L4 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </a>
              </span>
              <span className="hero-magnet inline-flex">
                <a
                  href="#contact"
                  className="inline-flex items-center rounded-full border border-black/[.1] bg-white/60 px-5 py-3 text-sm font-medium text-[var(--foreground)] backdrop-blur transition-colors hover:bg-black/[.04] dark:border-white/[.14] dark:bg-transparent dark:hover:bg-white/[.06]"
                >
                  Get in touch
                </a>
              </span>
            </div>

            <dl className="hero-fade mt-10 grid sm:mt-12 w-full max-w-md grid-cols-3 divide-x divide-black/[.08] border-t border-black/[.08] pt-6 dark:divide-white/[.1] dark:border-white/[.1]">
              {stats.map((stat) => (
                <div key={stat.label} className="px-3 first:pl-0 sm:px-4">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd
                    data-count={stat.count ?? undefined}
                    data-suffix={stat.suffix || undefined}
                    className="whitespace-nowrap text-base font-semibold tabular-nums tracking-tight text-[var(--foreground)] min-[380px]:text-lg sm:text-xl"
                  >
                    {stat.value}
                  </dd>
                  <dd className="mt-1 text-[11px] leading-4 text-zinc-500 sm:text-xs">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Project deck */}
          <div className="hero-deck relative min-w-0">
            <div ref={stageRef} className="relative touch-pan-y pt-10 [perspective:1400px] sm:pt-16">
              <div ref={tiltRef} className="relative aspect-[2000/1414] [transform-style:preserve-3d]">
                {projects.map((project, i) => (
                  <div
                    key={project.image}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    aria-hidden={i !== active}
                    className="absolute inset-0 origin-bottom overflow-hidden rounded-2xl border border-black/[.08] bg-zinc-100 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)] will-change-transform dark:border-white/[.1] dark:bg-zinc-900"
                  >
                    <Image
                      src={project.image}
                      alt={`${project.title} — ${project.category}`}
                      fill
                      sizes="(min-width: 1024px) 540px, 100vw"
                      preload={i === 0}
                      loading={i === 0 ? undefined : "eager"}
                      className="object-cover"
                    />
                    <div className="card-shade pointer-events-none absolute inset-0 bg-zinc-950" />
                  </div>
                ))}
              </div>
            </div>

            {/* Caption + controls */}
            <div
              className="hero-caption mt-8 flex flex-col gap-5"
              onFocus={() => setFocusHeld(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setFocusHeld(false);
              }}
            >
              <div ref={captionRef} className="flex items-end justify-between gap-4">
                {/* Announce slide changes only when the user is driving (not on every autoplay tick) */}
                <div className="min-w-0" aria-live={halted ? "polite" : "off"} aria-atomic="true">
                  <p className="cap font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {String(active + 1).padStart(2, "0")} / {String(COUNT).padStart(2, "0")} ·{" "}
                    {current.category}
                  </p>
                  <p className="cap mt-1 truncate text-lg font-semibold tracking-tight text-[var(--foreground)]">
                    {current.title}
                  </p>
                  <ul className="cap mt-2 flex flex-wrap gap-1.5">
                    {current.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-black/[.08] px-2 py-0.5 text-[11px] text-zinc-600 dark:border-white/[.1] dark:text-zinc-400"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
                {current.liveUrl && (
                  <a
                    href={current.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cap group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/[.1] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-black/[.04] dark:border-white/[.14] dark:hover:bg-white/[.06]"
                  >
                    Visit
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      <path d="M5 11l6-6m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                )}
              </div>

              <div className="flex items-center gap-3">
              <div className="flex flex-1 gap-2" role="group" aria-label="Featured projects">
                {projects.map((project, i) => (
                  <button
                    key={project.image}
                    type="button"
                    aria-current={i === active ? "true" : undefined}
                    aria-label={`Show ${project.title}`}
                    onClick={() => setActive(i)}
                    className="group relative h-6 flex-1"
                  >
                    <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-black/[.08] transition-colors group-hover:bg-black/[.16] dark:bg-white/[.1] dark:group-hover:bg-white/[.2]">
                      <span
                        ref={(el) => {
                          barRefs.current[i] = el;
                        }}
                        className="absolute inset-0 origin-left scale-x-0 rounded-full bg-[var(--foreground)]"
                      />
                    </span>
                  </button>
                ))}
              </div>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play project slideshow" : "Pause project slideshow"}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-black/[.1] text-zinc-600 outline-none transition-colors hover:bg-black/[.04] hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 motion-reduce:hidden dark:border-white/[.14] dark:text-zinc-400 dark:hover:bg-white/[.06]"
                >
                  {paused ? (
                    <svg viewBox="0 0 16 16" aria-hidden className="h-3 w-3">
                      <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 16 16" aria-hidden className="h-3 w-3">
                      <path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tech stack marquee */}
        <div className="hero-marquee mx-auto flex w-full max-w-6xl items-center gap-6 px-6 pb-8">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            Stack
          </span>
          <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="hero-marquee-track flex w-max">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
                  {stack.map((tech) => (
                    <li key={tech} className="flex items-center whitespace-nowrap text-sm text-zinc-500 dark:text-zinc-400">
                      <span className="px-5">{tech}</span>
                      <span aria-hidden className="h-1 w-1 rotate-45 bg-emerald-500/70" />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
