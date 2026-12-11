"use client";

import { useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { site } from "@/app/data/site";
import { isLoaderDone, markLoaderDone } from "@/app/lib/loader";
import { LogoMark } from "@/app/components/Logo";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

/** Status line shown under the progress bar, by progress threshold. */
const STATUSES: [number, string][] = [
  [0, "Loading assets"],
  [0.35, "Warming up animations"],
  [0.75, "Almost there"],
  [1, "Ready"],
];

const COLUMNS = 5;
const MAX_WAIT_MS = 3000;

/** Resolves when the page and its fonts have loaded, or after a timeout. */
function pageReady() {
  const loaded =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  return Promise.race([Promise.all([loaded, fonts]), timeout]);
}

export default function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const finish = () => {
        gsap.set(root, { display: "none" });
        document.documentElement.classList.remove("is-loading");
        try {
          sessionStorage.setItem("loader-seen", "1");
        } catch {}
      };

      // Skipped (already seen this session, or reduced motion): hand over immediately.
      if (isLoaderDone()) {
        finish();
        markLoaderDone();
        return;
      }

      const count = root.querySelector<HTMLElement>(".ld-count");
      const bar = root.querySelector<HTMLElement>(".ld-bar");
      const head = root.querySelector<HTMLElement>(".ld-head");
      const status = root.querySelector<HTMLElement>(".ld-status");
      const progress = { value: 0 };
      let statusText = STATUSES[0][1];

      const render = () => {
        const pct = Math.round(progress.value * 100);
        if (count) count.textContent = String(pct).padStart(3, "0");
        if (bar) gsap.set(bar, { scaleX: progress.value });
        if (head) gsap.set(head, { left: `${progress.value * 100}%` });

        // Swap the status line when a threshold is crossed.
        const next = [...STATUSES].reverse().find(([at]) => progress.value >= at)?.[1] ?? statusText;
        if (status && next !== statusText) {
          statusText = next;
          gsap
            .timeline()
            .to(status, { yPercent: -100, autoAlpha: 0, duration: 0.15, ease: "power2.in" })
            .add(() => {
              status.textContent = next;
            })
            .fromTo(status, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.2, ease: "power2.out" });
        }
      };

      // ── Intro: logo draws, name rises in, chrome fades up ──────────────
      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .fromTo(".ld-logo .logo-stroke", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, stagger: 0.1, ease: "power2.inOut" })
        .from(".ld-logo .logo-dot", { scale: 0, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(3)" }, 0.5)
        .from(".ld-char", { yPercent: 110, duration: 0.6, stagger: 0.02 }, 0)
        .from(".ld-fade", { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.05 }, 0.15)
        .from(".ld-bg", { autoAlpha: 0, duration: 0.8, ease: "power2.out" }, 0);

      // ── Progress: ease toward 85% while loading, then finish ──────────
      const crawl = gsap.to(progress, {
        value: 0.9,
        duration: 0.9,
        ease: "power2.inOut",
        onUpdate: render,
      });

      let cancelled = false;
      pageReady().then(() => {
        if (cancelled) return;
        const remaining = Math.max(0, crawl.duration() - crawl.time() - 0.3);

        gsap
          .timeline({ delay: remaining })
          .add(() => crawl.kill())
          .to(progress, { value: 1, duration: 0.3, ease: "power2.out", onUpdate: render })
          // ── Exit: content lifts away, columns slide up to reveal the page
          .to(".ld-char", { yPercent: -110, duration: 0.45, ease: "power4.in", stagger: 0.012 }, "+=0.08")
          .to(".ld-fade, .ld-count-wrap, .ld-logo", { autoAlpha: 0, y: -16, duration: 0.35, ease: "power2.in" }, "<")
          .to(".ld-bg", { autoAlpha: 0, duration: 0.3 }, "<")
          .add(markLoaderDone, "-=0.1")
          // Two-layer curtain: dark columns lead, an emerald layer trails just behind
          .to(".ld-col", { yPercent: -100, duration: 0.7, ease: "power4.inOut", stagger: 0.04 }, "<")
          .to(".ld-col-accent", { yPercent: -100, duration: 0.7, ease: "power4.inOut", stagger: 0.04 }, "<0.07")
          .add(finish);
      });

      return () => {
        cancelled = true;
      };
    },
    { scope: rootRef }
  );

  const [first, ...rest] = site.name.split(" ");
  const lines = [first, rest.join(" ")];

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading"
      className="site-loader fixed inset-0 z-[100] text-zinc-50"
    >
      {/* Curtain: emerald layer underneath, dark columns on top (both slide up on exit) */}
      <div aria-hidden className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div key={i} className="ld-col-accent h-full flex-1 bg-emerald-400 [margin-right:-1px]" />
        ))}
      </div>
      <div aria-hidden className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div key={i} className="ld-col h-full flex-1 bg-zinc-950 [margin-right:-1px]" />
        ))}
      </div>

      {/* Grid + glow, matching the hero and contact sections */}
      <div aria-hidden className="ld-bg pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-emerald-500/15 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_80%_70%_at_70%_20%,black_20%,transparent_100%)]" />
      </div>

      <div className="relative flex h-full flex-col justify-between p-6 sm:p-10">
        {/* Top row */}
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
          <span className="flex items-center gap-3">
            <LogoMark className="ld-logo h-8 w-8 text-white" />
            <span className="ld-fade">{site.name} — Portfolio</span>
          </span>
          <span className="ld-fade hidden sm:inline">{site.role}</span>
        </div>

        {/* Name */}
        <div aria-hidden className="text-[15vw] font-semibold leading-[0.9] tracking-[-0.05em] sm:text-[11vw] lg:text-[8.5vw]">
          {lines.map((line, l) => (
            <div key={l} className={`flex overflow-hidden pb-[0.05em] ${l === 1 ? "text-zinc-600" : ""}`}>
              {line.split("").map((char, i) => (
                <span key={i} className="ld-char inline-block">
                  {char === " " ? " " : char}
                </span>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom row: progress line + counter */}
        <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="ld-fade w-full sm:mb-3 sm:max-w-xs">
            <p className="h-4 overflow-hidden whitespace-nowrap font-mono text-[11px] uppercase leading-4 tracking-[0.2em] text-zinc-500">
              <span className="ld-status inline-block">{STATUSES[0][1]}</span>
            </p>
            <span className="relative mt-3 block h-px w-full bg-white/15">
              <span className="ld-bar absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-emerald-600 to-emerald-400" />
              {/* Glowing tip that rides the end of the bar */}
              <span className="ld-head absolute left-0 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300 shadow-[0_0_12px_3px_rgba(52,211,153,0.7)]" />
            </span>
          </div>
          <div className="ld-count-wrap flex items-start self-end font-mono font-semibold leading-none tracking-tighter tabular-nums">
            <span className="ld-count text-7xl sm:text-8xl lg:text-9xl">000</span>
            <span className="mt-2 text-xl text-emerald-400 sm:text-2xl">%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
