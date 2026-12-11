"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { site } from "@/app/data/site";
import { isLoaderDone, markLoaderDone } from "@/app/lib/loader";

gsap.registerPlugin(useGSAP);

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
      const progress = { value: 0 };
      const render = () => {
        const pct = Math.round(progress.value * 100);
        if (count) count.textContent = String(pct).padStart(3, "0");
        if (bar) gsap.set(bar, { scaleX: progress.value });
      };

      // ── Intro: name rises in, chrome fades up ──────────────────────────
      gsap
        .timeline({ defaults: { ease: "power4.out" } })
        .from(".ld-char", { yPercent: 110, duration: 0.6, stagger: 0.02 })
        .from(".ld-fade", { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.05 }, 0.15);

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
          .to(".ld-fade, .ld-count-wrap", { autoAlpha: 0, y: -16, duration: 0.35, ease: "power2.in" }, "<")
          .add(markLoaderDone, "-=0.1")
          .to(".ld-col", { yPercent: -100, duration: 0.7, ease: "power4.inOut", stagger: 0.04 }, "<")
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
      {/* Background columns (slide up on exit) */}
      <div aria-hidden className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div key={i} className="ld-col h-full flex-1 bg-zinc-950 [margin-right:-1px]" />
        ))}
      </div>

      <div className="relative flex h-full flex-col justify-between p-6 sm:p-10">
        {/* Top row */}
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
          <span className="ld-fade">{site.name} — Portfolio</span>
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
            <p className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Loading experience</p>
            <span className="relative mt-3 block h-px w-full overflow-hidden bg-white/15">
              <span className="ld-bar absolute inset-0 origin-left scale-x-0 bg-emerald-400" />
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
