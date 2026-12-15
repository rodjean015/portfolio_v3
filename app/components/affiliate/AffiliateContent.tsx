"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { commissionLabel, referral, tools } from "@/app/data/affiliate";
import { onLoaderDone } from "@/app/lib/loader";
import AffiliateGear from "@/app/components/affiliate/AffiliateGear";
import type { AffiliateLink } from "@/app/lib/supabase";
import AffiliateForm from "@/app/components/affiliate/AffiliateForm";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");
const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const CALC_MIN = 1000;
const CALC_MAX = 50000;
const CALC_STEP = 500;

function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={className}>
      <path d="M5 11l6-6m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AffiliateContent({ gear = [] }: { gear?: AffiliateLink[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [projectValue, setProjectValue] = useState(10000);
  const earningsRef = useRef<HTMLSpanElement>(null);
  const shownEarnings = useRef({ value: 10000 * referral.commissionRate });

  // ── Page animations ────────────────────────────────────────────────────
  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Hero waits for the loading screen (first visit of the session)
        const intro = gsap
          .timeline({ paused: true, defaults: { ease: "power3.out" } })
          .from(".af-word", { yPercent: 115, duration: 1, stagger: 0.06, ease: "power4.out" })
          .from(".af-hero-fade", { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, "-=0.7")
          .from(".af-card", { y: 60, rotation: 3, autoAlpha: 0, duration: 1.1, ease: "power4.out" }, 0.3);

        const big = root.querySelector<HTMLElement>(".af-big");
        if (big) {
          const counter = { value: 0 };
          intro.to(
            counter,
            {
              value: referral.commissionRate * 100,
              duration: 1.4,
              ease: "power2.out",
              onUpdate: () => {
                big.textContent = String(Math.round(counter.value));
              },
            },
            0.6
          );
        }
        const stopWaiting = onLoaderDone(() => intro.play());

        // Sections fade up as they enter
        gsap.set(".af-reveal", { autoAlpha: 0, y: 40 });
        ScrollTrigger.batch(".af-reveal", {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }),
        });

        // Line connecting the three steps draws across
        gsap.from(".af-steps-line", {
          scaleX: 0,
          transformOrigin: "0% 50%",
          ease: "none",
          scrollTrigger: { trigger: ".af-steps", start: "top 75%", end: "bottom 60%", scrub: 0.6 },
        });

        return stopWaiting;
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  // ── Calculator: earnings tween toward the new value ────────────────────
  useEffect(() => {
    const el = earningsRef.current;
    if (!el) return;
    const target = projectValue * referral.commissionRate;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(shownEarnings.current, {
      value: target,
      duration: reduce ? 0 : 0.5,
      ease: "power3.out",
      overwrite: true,
      onUpdate: () => {
        el.textContent = money(shownEarnings.current.value);
      },
    });
  }, [projectValue]);

  const sliderPct = ((projectValue - CALC_MIN) / (CALC_MAX - CALC_MIN)) * 100;

  return (
    <div id="top" ref={rootRef} className="relative">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="hero-grid absolute inset-0" />
          <div className="absolute -top-24 right-[10%] h-[420px] w-[420px] rounded-full bg-emerald-400/20 blur-[110px] dark:bg-emerald-500/15" />
        </div>

        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-20 pt-12 sm:pb-28 sm:pt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="flex flex-col items-start">
            <p className="af-hero-fade inline-flex items-center gap-2 rounded-full border border-black/[.08] bg-white/70 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-600 backdrop-blur dark:border-white/[.1] dark:bg-white/[.04] dark:text-zinc-400">
              <span className="rounded-full bg-emerald-400 px-1.5 py-px text-[10px] font-semibold tracking-normal text-emerald-950">New</span>
              Affiliate program
            </p>

            <h1 className="mt-6 text-[2.6rem] font-semibold leading-[1.03] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl">
              {[
                { text: "Know someone who", muted: false },
                { text: "needs a developer?", muted: true },
              ].map((line) => (
                <span key={line.text} className={`block ${line.muted ? "text-zinc-500" : ""}`}>
                  {line.text.split(" ").map((word, i) => (
                    <span key={i}>
                      {i > 0 && " "}
                      <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                        <span className="af-word inline-block">{word}</span>
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p className="af-hero-fade mt-6 max-w-lg text-base leading-7 text-zinc-600 dark:text-zinc-400">
              Introduce a client and earn <strong className="font-semibold text-[var(--foreground)]">{commissionLabel}</strong>{" "}
              of their first paid invoice. Plus, the tools I build with, with links that support my work.
            </p>

            <div className="af-hero-fade mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#apply"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] transition-[opacity,transform] hover:opacity-90 active:scale-[0.97]"
              >
                Join the program
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5">
                  <path d="M3 8h10m0 0L9 4m4 4l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a
                href="#tools"
                className="inline-flex items-center rounded-full border border-black/[.1] bg-white/60 px-5 py-3 text-sm font-medium text-[var(--foreground)] backdrop-blur transition-colors hover:bg-black/[.04] dark:border-white/[.14] dark:bg-transparent dark:hover:bg-white/[.06]"
              >
                See my toolkit
              </a>
            </div>
          </div>

          {/* Commission card */}
          <div className="af-card relative overflow-hidden rounded-[2rem] bg-zinc-950 p-8 text-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.5)] sm:p-10 dark:border dark:border-white/10">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/30 blur-3xl" />
            <p className="relative font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">You earn</p>
            <p className="relative mt-4 flex items-start font-semibold leading-none tracking-[-0.05em]">
              <span className="af-big text-[7rem] tabular-nums sm:text-[8.5rem]">{Math.round(referral.commissionRate * 100)}</span>
              <span className="mt-3 text-5xl text-emerald-400">%</span>
            </p>
            <p className="relative mt-3 text-sm text-white/60">of the first paid invoice, for every client you refer.</p>
            <ul className="relative mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/80">
              {["No cap on referrals", "Free to join, no commitment", "Paid once the client's invoice clears"].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-400/15 text-emerald-400">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────────────────── */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="af-reveal max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">How it works</p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-[var(--foreground)] sm:text-5xl">
            Three steps. <span className="text-zinc-500">Zero hassle.</span>
          </h2>
        </div>

        <ol className="af-steps relative mt-12 grid gap-4 md:grid-cols-3">
          <span aria-hidden className="af-steps-line absolute left-8 right-8 top-[3.25rem] hidden h-px bg-gradient-to-r from-emerald-500/70 via-black/[.12] to-emerald-500/70 md:block dark:via-white/[.14]" />
          {referral.steps.map((step, i) => (
            <li key={step.title} className="af-reveal relative">
              <div className="h-full rounded-3xl border border-black/[.08] bg-zinc-50/60 p-7 dark:border-white/[.08] dark:bg-white/[.02]">
                <span className="relative grid h-12 w-12 place-items-center rounded-2xl border border-black/[.08] bg-[var(--background)] font-mono text-sm font-semibold text-[var(--foreground)] shadow-[0_6px_16px_-8px_rgba(0,0,0,0.25)] dark:border-white/[.1]">
                  {pad(i + 1)}
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-[var(--foreground)]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Calculator + who to refer ──────────────────────────────────── */}
      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-16 sm:pb-24 lg:grid-cols-[1.3fr_1fr]">
        <div className="af-reveal rounded-3xl border border-black/[.08] p-7 sm:p-9 dark:border-white/[.08]">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Earnings calculator</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm text-zinc-500">Project value</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">{money(projectValue)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-zinc-500">You&apos;d earn</p>
              <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-emerald-600 sm:text-5xl dark:text-emerald-400">
                <span ref={earningsRef}>{money(projectValue * referral.commissionRate)}</span>
              </p>
            </div>
          </div>
          <label htmlFor="af-range" className="sr-only">
            Project value
          </label>
          <input
            id="af-range"
            type="range"
            min={CALC_MIN}
            max={CALC_MAX}
            step={CALC_STEP}
            value={projectValue}
            onChange={(e) => setProjectValue(Number(e.target.value))}
            className="mt-8 h-2 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-emerald-500 [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-emerald-500 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
            style={{
              background: `linear-gradient(to right, rgb(16 185 129) ${sliderPct}%, rgba(127,127,127,0.2) ${sliderPct}%)`,
            }}
          />
          <div className="mt-2 flex justify-between font-mono text-[11px] text-zinc-500">
            <span>{money(CALC_MIN)}</span>
            <span>{money(CALC_MAX)}+</span>
          </div>
          <p className="mt-6 text-xs leading-5 text-zinc-500">
            Estimate only: {commissionLabel} of the first paid invoice. The exact amount is confirmed in writing before
            work starts.
          </p>
        </div>

        <div className="af-reveal rounded-3xl bg-zinc-950 p-7 text-white sm:p-9 dark:bg-white/[.04] dark:ring-1 dark:ring-white/10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">Great referrals</p>
          <p className="mt-4 text-2xl font-semibold tracking-tight">Who should you send my way?</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {referral.idealReferrals.map((item) => (
              <li key={item} className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Apply (dark) ───────────────────────────────────────────────── */}
      <section id="apply" data-nav-dark className="relative overflow-hidden bg-zinc-950 text-zinc-50">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-20%] h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[140px]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black_30%,transparent_100%)]" />
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="af-reveal">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">Join the program</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-5xl">
              Apply in a minute. <span className="text-emerald-400">Earn for years.</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-zinc-400">
              Tell me a little about yourself and who you&apos;d introduce. I&apos;ll reply with your referral code
              and how to share it.
            </p>
            <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">The fine print</p>
            <ul className="mt-4 flex flex-col gap-3">
              {referral.terms.map((term) => (
                <li key={term} className="flex gap-3 text-sm leading-6 text-zinc-300">
                  <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  {term}
                </li>
              ))}
            </ul>
          </div>

          <div className="af-reveal relative rounded-[2rem] border border-white/10 bg-white/[.03] p-6 shadow-[0_40px_120px_-40px_rgba(16,185,129,0.35)] backdrop-blur-xl sm:p-8">
            <div aria-hidden className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300/80">Application</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-white">Become an affiliate</p>
            <div className="mt-7">
              <AffiliateForm />
            </div>
          </div>
        </div>
      </section>

      {/* ── Recommended tools ──────────────────────────────────────────── */}
      <section id="tools" className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <div className="af-reveal grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Recommended tools</p>
            <h2 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-[var(--foreground)] sm:text-5xl">
              What I build with, <span className="text-zinc-500">every day.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-zinc-600 lg:justify-self-end dark:text-zinc-400">
            Services I rely on in real client projects. Some links are affiliate links: signing up through them may
            support my work, at no extra cost to you.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const href = tool.affiliateUrl || tool.url;
            const isAffiliate = Boolean(tool.affiliateUrl);
            return (
              <li key={tool.name} className="af-reveal">
                <a
                  href={href}
                  target="_blank"
                  rel={isAffiliate ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                  className="group relative flex h-full flex-col rounded-3xl border border-black/[.08] bg-zinc-50/60 p-7 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_24px_50px_-28px_rgba(16,185,129,0.45)] dark:border-white/[.08] dark:bg-white/[.02]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-lg font-semibold text-white dark:bg-white dark:text-zinc-950">
                      {tool.name[0]}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500">{tool.category}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-[var(--foreground)]">{tool.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{tool.description}</p>
                  {tool.perk && (
                    <p className="mt-4 self-start rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {tool.perk}
                    </p>
                  )}
                  <div className="mt-6 flex items-center justify-between border-t border-black/[.06] pt-4 text-sm dark:border-white/[.08]">
                    <span className="font-medium text-[var(--foreground)]">{isAffiliate ? "Get started" : "Visit site"}</span>
                    <span className="flex items-center gap-2">
                      {isAffiliate && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">Affiliate link</span>
                      )}
                      <span className="grid h-8 w-8 place-items-center rounded-full border border-black/[.1] transition-[background-color,border-color,color,rotate] duration-300 group-hover:rotate-45 group-hover:border-emerald-500 group-hover:bg-emerald-500 group-hover:text-white dark:border-white/[.14]">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Gear (affiliate_links in Supabase) ─────────────────────────────── */}
      <AffiliateGear items={gear} />

      {/* ── FAQ ────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-3xl px-6 pb-24 sm:pb-32">
        <p className="af-reveal font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Questions</p>
        <div className="af-reveal mt-6 border-t border-black/[.1] dark:border-white/[.12]">
          {referral.faqs.map((faq) => (
            <details key={faq.q} className="group border-b border-black/[.1] dark:border-white/[.12]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold tracking-tight text-[var(--foreground)] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 [&::-webkit-details-marker]:hidden">
                {faq.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-black/[.1] transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:bg-[var(--foreground)] group-open:text-[var(--background)] dark:border-white/[.14]">
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <p className="-mt-2 pb-6 pr-12 text-sm leading-7 text-zinc-600 dark:text-zinc-400">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
