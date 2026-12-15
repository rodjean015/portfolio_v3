"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pauseWhenOffscreen } from "@/app/lib/motion";
import { useGSAP } from "@gsap/react";
import { commissionLabel, referral } from "@/app/data/affiliate";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Home page promo card for the affiliate program (sits between Experience and Contact). */
export default function AffiliatePromo() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: section, start: "top 80%" },
          defaults: { ease: "power3.out" },
        });
        tl.from(".ap-card", { y: 60, autoAlpha: 0, duration: 1 })
          .from(".ap-fade", { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, "-=0.6")
          .from(".ap-step", { x: 24, autoAlpha: 0, duration: 0.6, stagger: 0.1 }, "-=0.5");

        const big = section.querySelector<HTMLElement>(".ap-big");
        if (big) {
          const counter = { value: 0 };
          tl.to(
            counter,
            {
              value: referral.commissionRate * 100,
              duration: 1.2,
              ease: "power2.out",
              onUpdate: () => {
                big.textContent = `${Math.round(counter.value)}%`;
              },
            },
            0.3
          );
        }

        // Soft glow drifts slowly
        const glow = gsap.to(".ap-glow", {
          x: 60,
          y: -30,
          duration: 6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
        pauseWhenOffscreen(section, [glow]);
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section id="affiliate" ref={sectionRef} className="relative px-6 pb-24 sm:pb-32">
      <div className="ap-card relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-black/[.08] bg-zinc-50 p-8 sm:p-12 dark:border-white/[.1] dark:bg-white/[.03]">
        <div aria-hidden className="ap-glow pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/25 blur-[100px]" />
        <div
          aria-hidden
          className="hero-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_60%_80%_at_0%_0%,black,transparent)]"
        />

        <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
          <div>
            <p className="ap-fade inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
              <span className="rounded-full bg-emerald-400 px-1.5 py-px text-[10px] font-semibold tracking-normal text-emerald-950">
                New
              </span>
              Affiliate program
            </p>
            <h2 className="ap-fade mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-[var(--foreground)] sm:text-5xl">
              Refer a client, <br className="hidden sm:block" />
              earn <span className="ap-big text-emerald-600 tabular-nums dark:text-emerald-400">{commissionLabel}</span>.
            </h2>
            <p className="ap-fade mt-5 max-w-md text-base leading-7 text-zinc-600 dark:text-zinc-400">
              Know a startup or business that needs an app built? Introduce them and earn {commissionLabel} of their
              first paid invoice. Free to join, no cap.
            </p>
            <div className="ap-fade mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/affiliate#apply"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]"
              >
                Become an affiliate
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5">
                  <path d="M3 8h10m0 0L9 4m4 4l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <Link
                href="/affiliate"
                className="inline-flex items-center rounded-full border border-black/[.1] px-5 py-3 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-black/[.04] dark:border-white/[.14] dark:hover:bg-white/[.06]"
              >
                How it works
              </Link>
            </div>
          </div>

          <ol className="flex flex-col gap-3">
            {referral.steps.map((step, i) => (
              <li
                key={step.title}
                className="ap-step flex gap-4 rounded-2xl border border-black/[.06] bg-[var(--background)] p-5 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.25)] dark:border-white/[.08]"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[var(--foreground)]">{step.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
