"use client";

import { Fragment, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";
import { experience } from "@/app/data/experience";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrollToPlugin, ScrambleTextPlugin);

const COUNT = experience.length;
const yearOf = (date: string) => date.match(/\d{4}/)?.[0] ?? date;
const pad = (n: number) => String(n).padStart(2, "0");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Aug 2025" → months since year 0, or null for "Present"/unparseable. */
function monthIndex(date: string): number | null {
  const m = date.match(/([A-Za-z]{3})\w*\s+(\d{4})/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1]);
  return month < 0 ? null : Number(m[2]) * 12 + month;
}
/** Inclusive span between two month indexes, e.g. "1 yr 4 mos". */
function formatSpan(from: number, to: number) {
  const total = Math.max(1, to - from + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  return [years && `${years} yr${years > 1 ? "s" : ""}`, months && `${months} mo${months > 1 ? "s" : ""}`]
    .filter(Boolean)
    .join(" ");
}

/** Monogram tile colours, one per role in order. */
const ACCENTS = [
  "from-emerald-400 to-teal-600",
  "from-sky-400 to-indigo-600",
  "from-amber-300 to-orange-600",
  "from-violet-400 to-fuchsia-600",
];
const initials = (company: string) =>
  company
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter((w) => w && w !== "Inc")
    .slice(0, 2)
    .map((w, i, all) => (all.length === 1 ? w.slice(0, 2) : w[0]))
    .join("");

const earliestYear = Math.min(...experience.map((job) => Number(yearOf(job.start)) || Infinity));
const currentCount = experience.filter((job) => job.current).length;

/** Wraps figures like "40%" so they can count up when revealed. */
function WithFigures({ text }: { text: string }) {
  const parts = text.split(/(\d+%)/);
  return (
    <>
      {parts.map((part, i) =>
        /^\d+%$/.test(part) ? (
          <span
            key={i}
            className="ex-num font-semibold text-emerald-800 tabular-nums dark:text-emerald-400"
            data-value={parseInt(part, 10)}
          >
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const list = section.querySelector<HTMLElement>(".ex-list");
      const items = gsap.utils.toArray<HTMLElement>(".ex-item", section);
      const nowCompany = section.querySelector<HTMLElement>(".ex-now-company");
      const nowRole = section.querySelector<HTMLElement>(".ex-now-role");
      const nowYear = section.querySelector<HTMLElement>(".ex-now-year");
      if (!list) return;

      /** "Now viewing" text decodes into the new role. */
      const scramble = (el: HTMLElement | null, text: string, chars: string, duration: number) => {
        if (!el) return;
        gsap.to(el, {
          duration,
          scrambleText: { text, chars, speed: 0.6, revealDelay: 0.15 },
          ease: "none",
          overwrite: true,
        });
      };

      let active = -1;
      const setActive = (index: number) => {
        if (index === active) return;
        const first = active === -1;
        active = index;
        items.forEach((item, i) => {
          item.dataset.active = String(i === index);
        });
        if (!first) {
          const job = experience[index];
          scramble(nowCompany, job.company, "upperCase", 0.7);
          scramble(nowRole, job.role, "lowerCase", 0.8);
          scramble(nowYear, yearOf(job.start), "0123456789", 0.6);
          // A ring pulses out of the newly active role's node.
          const ring = items[index]?.querySelector(".ex-ring");
          if (ring) {
            gsap.fromTo(
              ring,
              { scale: 1, autoAlpha: 0.7 },
              { scale: 2.6, autoAlpha: 0, duration: 0.9, ease: "power2.out", overwrite: true }
            );
          }
        }
        section.querySelectorAll<HTMLElement>(".ex-seg").forEach((seg, i) => {
          gsap.to(seg, { scaleX: i <= index ? 1 : 0, duration: 0.6, ease: "power3.inOut", overwrite: true });
        });
        section.querySelectorAll<HTMLElement>(".ex-jump").forEach((btn, i) => {
          btn.dataset.active = String(i === index);
        });
        const counter = section.querySelector<HTMLElement>(".ex-index");
        if (counter) counter.textContent = pad(index + 1);
      };

      // Durations: finished roles are static; "Present" needs today's date, so fill it in here
      // (client-side) rather than during prerender.
      const now = new Date();
      const nowIndex = now.getFullYear() * 12 + now.getMonth();
      section.querySelectorAll<HTMLElement>(".ex-duration").forEach((el) => {
        const from = monthIndex(el.dataset.start ?? "");
        const to = monthIndex(el.dataset.end ?? "") ?? nowIndex;
        if (from !== null) el.textContent = formatSpan(from, to);
      });

      // Sidebar company list scrolls to that role.
      const jumps = gsap.utils.toArray<HTMLButtonElement>(".ex-jump", section);
      const onJump = (e: Event) => {
        const i = Number((e.currentTarget as HTMLElement).dataset.index);
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        gsap.to(window, {
          scrollTo: { y: items[i], offsetY: window.innerHeight * 0.3, autoKill: true },
          duration: reduce ? 0 : 1.1,
          ease: "power3.inOut",
        });
      };
      jumps.forEach((btn) => btn.addEventListener("click", onJump));

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        items.forEach((item) => (item.dataset.active = "true"));
        section.querySelectorAll<HTMLElement>(".ex-seg").forEach((seg) => gsap.set(seg, { scaleX: 1 }));
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setActive(0);

        // ── Heading: lines slide up from behind a mask ───────────────────
        SplitText.create(".ex-heading", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.12,
              scrollTrigger: { trigger: ".ex-heading", start: "top 85%" },
            }),
        });
        gsap.from(".ex-fade", {
          autoAlpha: 0,
          y: 20,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".ex-heading", start: "top 80%" },
        });

        // ── Timeline line draws with scroll ──────────────────────────────
        gsap.fromTo(
          ".ex-fill",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: list, start: "top 60%", end: "bottom 85%", scrub: 0.6 },
          }
        );

        // ── Which role is "current": the last one past 60% of the viewport
        ScrollTrigger.create({
          trigger: list,
          start: "top 60%",
          end: "bottom top",
          onUpdate: () => {
            const marker = window.innerHeight * 0.6;
            let index = 0;
            items.forEach((item, i) => {
              if (item.getBoundingClientRect().top <= marker) index = i;
            });
            // Near the very bottom of the page the last role may never reach the marker.
            if (ScrollTrigger.maxScroll(window) - window.scrollY < 8) index = COUNT - 1;
            setActive(index);
          },
          onLeaveBack: () => setActive(0),
        });

        // ── Each role card folds up into place, tied to scroll ───────────
        items.forEach((item) => {
          gsap.fromTo(
            item.querySelector(".ex-fold"),
            { rotationX: -38, y: 70, autoAlpha: 0, transformPerspective: 1400, transformOrigin: "50% 0%" },
            {
              rotationX: 0,
              y: 0,
              autoAlpha: 1,
              ease: "power1.out",
              scrollTrigger: { trigger: item, start: "top 98%", end: "top 62%", scrub: 0.5 },
            }
          );

          // Details follow once the card is mostly in.
          const tl = gsap.timeline({
            scrollTrigger: { trigger: item, start: "top 72%" },
            defaults: { ease: "power3.out" },
          });
          tl.from(item.querySelector(".ex-node"), { scale: 0, duration: 0.6, ease: "back.out(2.5)" })
            .from(
              item.querySelector(".ex-logo"),
              { rotationY: 90, autoAlpha: 0, duration: 0.7, transformPerspective: 400 },
              0
            )
            .from(item.querySelectorAll(".ex-point"), { autoAlpha: 0, x: -14, duration: 0.6, stagger: 0.1 }, 0.15);

          const tags = item.querySelectorAll(".ex-tag");
          if (tags.length) {
            tl.from(tags, { autoAlpha: 0, scale: 0.8, duration: 0.4, stagger: 0.04, ease: "back.out(2)" }, 0.3);
          }

          item.querySelectorAll<HTMLElement>(".ex-num").forEach((num) => {
            const value = Number(num.dataset.value);
            const counter = { v: 0 };
            tl.to(
              counter,
              {
                v: value,
                duration: 1.2,
                ease: "power2.out",
                onUpdate: () => {
                  num.textContent = `${Math.round(counter.v)}%`;
                },
              },
              0.45
            );
          });
        });
      });

      return () => {
        jumps.forEach((btn) => btn.removeEventListener("click", onJump));
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section id="experience" ref={sectionRef} className="relative pb-28 pt-20 sm:pb-40 sm:pt-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 sm:gap-16 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        {/* Sticky intro */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="ex-fade font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
            Experience · {String(COUNT).padStart(2, "0")} roles
          </p>
          <h2 className="ex-heading mt-4 text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--foreground)] sm:text-6xl">
            Where I&apos;ve been <span className="text-zinc-500">building.</span>
          </h2>
          <p className="ex-fade mt-6 max-w-sm text-base leading-7 text-zinc-600 dark:text-zinc-400">
            From healthcare data to machine learning to leading full-stack builds for transport
            platforms used every day.
          </p>

          {/* Rolling company / role / year display */}
          <div className="ex-fade relative mt-12 hidden overflow-hidden rounded-3xl border border-black/[.08] bg-zinc-50/60 p-6 lg:block dark:border-white/[.1] dark:bg-white/[.02]">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-emerald-400/15 blur-3xl"
            />
            <div className="relative flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
              <span>Now viewing</span>
              <span>
                <span className="ex-index text-[var(--foreground)]">01</span> / {pad(COUNT)}
              </span>
            </div>

            {/* Text scrambles into the active role (see setActive) */}
            <p className="ex-now-company relative mt-4 h-7 truncate text-lg font-semibold leading-7 text-[var(--foreground)]">
              {experience[0].company}
            </p>
            <p className="ex-now-role relative h-5 truncate text-sm leading-5 text-zinc-500">
              {experience[0].role}
            </p>
            <p
              aria-hidden
              className="ex-now-year relative mt-2 h-[4.5rem] font-mono text-6xl font-semibold leading-[4.5rem] tracking-tighter text-black/45 tabular-nums dark:text-white/35"
            >
              {yearOf(experience[0].start)}
            </p>

            {/* Segmented progress, one segment per role */}
            <div className="relative mt-5 flex gap-1.5">
              {experience.map((job) => (
                <span key={job.company} className="relative h-1 flex-1 overflow-hidden rounded-full bg-black/[.08] dark:bg-white/[.1]">
                  <span className="ex-seg absolute inset-0 origin-left scale-x-0 rounded-full bg-emerald-500" />
                </span>
              ))}
            </div>

            {/* Jump list */}
            <ul className="relative mt-5 flex flex-col">
              {experience.map((job, i) => (
                <li key={job.company}>
                  <button
                    type="button"
                    data-index={i}
                    data-active={i === 0}
                    className="ex-jump group/jump flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm text-zinc-500 outline-none transition-colors hover:bg-black/[.04] hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 data-[active=true]:text-[var(--foreground)] dark:hover:bg-white/[.05]"
                  >
                    <span className="font-mono text-[11px] text-zinc-500 transition-colors group-data-[active=true]/jump:text-emerald-700 dark:text-zinc-400 dark:group-data-[active=true]/jump:text-emerald-400">
                      {pad(i + 1)}
                    </span>
                    <span className="truncate">{job.company}</span>
                    <span className="ml-auto font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{yearOf(job.start)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick facts (all screens) */}
          <dl className="ex-fade mt-8 flex gap-8 lg:mt-6">
            {[
              { value: pad(COUNT), label: "Roles" },
              { value: String(earliestYear), label: "Building since" },
              { value: pad(currentCount), label: "Active now" },
            ].map((fact) => (
              <div key={fact.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{fact.label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </aside>

        {/* Timeline */}
        <ol className="ex-list relative">
          {/* Track and animated fill */}
          <span aria-hidden className="absolute bottom-2 left-[11px] top-2 w-px bg-black/[.08] dark:bg-white/[.1]" />
          <span
            aria-hidden
            className="ex-fill absolute bottom-2 left-[11px] top-2 w-px origin-top bg-gradient-to-b from-emerald-500 via-emerald-500/70 to-[var(--foreground)]"
          />

          {experience.map((job, i) => (
            <li
              key={`${job.company}-${job.role}`}
              data-active={i === 0}
              className="ex-item group/item relative pb-6 pl-8 last:pb-0 sm:pb-8 sm:pl-10"
            >
              {/* Node */}
              <span
                aria-hidden
                className="ex-ring pointer-events-none absolute left-0 top-8 h-[23px] w-[23px] rounded-full border-2 border-emerald-500 opacity-0"
              />
              <span className="ex-node absolute left-0 top-8 grid h-[23px] w-[23px] place-items-center rounded-full border border-black/[.12] bg-[var(--background)] transition-colors duration-500 group-data-[active=true]/item:border-emerald-500 dark:border-white/[.16]">
                <span className="h-2 w-2 rounded-full bg-zinc-300 transition-[background-color,transform] duration-500 group-data-[active=true]/item:scale-125 group-data-[active=true]/item:bg-emerald-500 dark:bg-zinc-700" />
              </span>

              {/* Fold wrapper: GSAP animates this, the card inside keeps its CSS transitions */}
              <div className="ex-fold">
              <div className="relative rounded-3xl border border-transparent p-5 opacity-85 transition-[opacity,background-color,border-color,box-shadow] duration-500 group-data-[active=true]/item:border-black/[.08] group-data-[active=true]/item:bg-white group-data-[active=true]/item:opacity-100 group-data-[active=true]/item:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.25)] sm:p-7 dark:group-data-[active=true]/item:border-white/[.1] dark:group-data-[active=true]/item:bg-white/[.03] dark:group-data-[active=true]/item:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]">
                {/* Emerald edge on the active card */}
                <span
                  aria-hidden
                  className="absolute bottom-6 left-0 top-6 w-[2px] origin-top scale-y-0 rounded-full bg-emerald-500 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] group-data-[active=true]/item:scale-y-100"
                />

                <div className="flex items-start gap-4">
                  {/* Company logo (monogram if none) */}
                  {job.logo ? (
                    <span className="ex-logo grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-black/[.06] bg-white p-1.5 shadow-[0_8px_20px_-12px_rgba(0,0,0,0.35)] dark:border-white/[.12]">
                      <Image
                        src={job.logo}
                        alt={`${job.company} logo`}
                        width={36}
                        height={36}
                        className="h-full w-full rounded-lg object-contain"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className={`ex-logo grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-semibold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_-10px_rgba(0,0,0,0.45)] ${ACCENTS[i % ACCENTS.length]}`}
                    >
                      {initials(job.company)}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="ex-meta font-mono text-xs text-zinc-600 dark:text-zinc-400">
                        {job.start} — {job.end}
                      </span>
                      <span
                        className="ex-meta ex-duration rounded-full bg-black/[.04] px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-white/[.06] dark:text-zinc-400"
                        data-start={job.start}
                        data-end={job.end}
                      >
                        {(() => {
                          const from = monthIndex(job.start);
                          const to = monthIndex(job.end);
                          return from !== null && to !== null ? formatSpan(from, to) : "Ongoing";
                        })()}
                      </span>
                      {job.current && (
                        <span className="ex-meta inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-400">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                          Current
                        </span>
                      )}
                    </div>

                    <h3 className="ex-role mt-2 text-xl font-semibold tracking-tight text-[var(--foreground)] sm:text-2xl">
                      {job.role}
                    </h3>
                    <p className="ex-meta mt-0.5 text-[15px] text-zinc-600 dark:text-zinc-400">{job.company}</p>
                  </div>
                </div>

                <ul className="mt-5 flex flex-col gap-3">
                  {job.points.map((point) => (
                    <li
                      key={point}
                      className="ex-point flex gap-3 text-[15px] leading-7 text-zinc-600 dark:text-zinc-400"
                    >
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="mt-[0.45rem] h-3.5 w-3.5 shrink-0 text-emerald-500">
                        <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>
                        <WithFigures text={point} />
                      </span>
                    </li>
                  ))}
                </ul>

                {job.stack && (
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {job.stack.map((tag) => (
                      <li
                        key={tag}
                        className="ex-tag rounded-full border border-black/[.08] bg-[var(--background)] px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/[.1] dark:text-zinc-400"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
