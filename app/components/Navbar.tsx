"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { site } from "@/app/data/site";
import { LogoMark } from "@/app/components/Logo";
import ThemeToggle from "@/app/components/ThemeToggle";
import { onLoaderDone } from "@/app/lib/loader";
import { dismissPromo } from "@/app/lib/promo";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

// "/#id" links track sections on the home page; plain paths match the current route.
const links: { href: string; label: string; badge?: string }[] = [
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/blog", label: "Blog" },
  { href: "/affiliate", label: "Affiliate", badge: "New" },
  { href: "/#contact", label: "Contact" },
];

/** Announcement bar; dismissal is remembered (see promoInitScript in app/lib/promo.ts). */
const PROMO_HIDDEN_ON = ["/affiliate"];

const sectionLinks = links.filter((l) => l.href.startsWith("/#"));
// Sections that exist on the home page but have no nav link: they clear the highlight.
const unlinkedSections = ["top"];

const FLOAT_THRESHOLD = 16;
const HIDE_THRESHOLD = 140;

/** Slide the highlight pill under the given link, or fade it out when there is none. */
function moveIndicator(
  indicator: HTMLElement | null,
  href: string | null,
  linkEls: Map<string, HTMLElement>
) {
  if (!indicator) return;
  const el = href ? linkEls.get(href) : undefined;

  if (!el) {
    gsap.to(indicator, { autoAlpha: 0, duration: 0.25, ease: "power2.out" });
    return;
  }

  // The link's offsetParent is its own <li>, so add the <li>'s offset within the <ul>.
  const item = el.offsetParent as HTMLElement | null;
  const x = el.offsetLeft + (item && item !== indicator.offsetParent ? item.offsetLeft : 0);
  const target = { x, width: el.offsetWidth };
  if (Number(gsap.getProperty(indicator, "opacity")) < 0.05) {
    gsap.set(indicator, target);
    gsap.to(indicator, { autoAlpha: 1, duration: 0.25 });
  } else {
    gsap.to(indicator, { ...target, autoAlpha: 1, duration: 0.45, ease: "power3.out" });
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [sectionActive, setSectionActive] = useState<string | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const lineTopRef = useRef<HTMLSpanElement>(null);
  const lineBottomRef = useRef<HTMLSpanElement>(null);
  const promoRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const linkEls = useRef(new Map<string, HTMLAnchorElement>());
  const hovering = useRef(false);
  const openRef = useRef(open);

  const isHome = pathname === "/";
  const showPromo = !PROMO_HIDDEN_ON.some((p) => pathname?.startsWith(p));
  const active = isHome
    ? sectionActive
    : links.find((l) => !l.href.startsWith("/#") && pathname?.startsWith(l.href))?.href ?? null;
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    openRef.current = open;
  });

  // ── Intro, scroll behaviour, mobile menu timeline ──────────────────────
  useGSAP(
    () => {
      const header = headerRef.current;
      const bar = barRef.current;
      const bg = bgRef.current;
      const progress = progressRef.current;
      const overlay = overlayRef.current;
      if (!header || !bar || !bg || !progress || !overlay) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Intro (waits for the loading screen)
      let stopWaiting = () => {};
      if (reduceMotion) {
        gsap.set(bar, { autoAlpha: 1 });
      } else {
        const intro = gsap
          .timeline({ paused: true, defaults: { ease: "power3.out" } })
          .fromTo(bar, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.8 })
          .from(
            ".nav-item",
            { autoAlpha: 0, y: -10, duration: 0.5, stagger: 0.05 },
            "-=0.5"
          )
          // Logo strokes draw themselves, then the full stop pops in
          .fromTo(
            ".nav-logo .logo-stroke",
            { drawSVG: "0%" },
            { drawSVG: "100%", duration: 0.9, stagger: 0.15, ease: "power2.inOut" },
            0.25
          )
          .from(
            ".nav-logo .logo-dot",
            { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(3)" },
            "-=0.25"
          );
        stopWaiting = onLoaderDone(() => intro.play());
      }

      // Logo hover: redraw the monogram
      const logo = header.querySelector<HTMLElement>(".nav-logo");
      const redraw = () =>
        gsap
          .timeline()
          .fromTo(
            ".nav-logo .logo-stroke",
            { drawSVG: "0% 0%" },
            { drawSVG: "0% 100%", duration: 0.6, stagger: 0.1, ease: "power2.inOut", overwrite: true }
          )
          .fromTo(
            ".nav-logo .logo-dot",
            { scale: 0, transformOrigin: "50% 50%" },
            { scale: 1, duration: 0.45, ease: "back.out(3)", overwrite: true },
            "-=0.2"
          );
      if (!reduceMotion) logo?.addEventListener("mouseenter", redraw);

      // Scroll: float, hide/show, progress
      const setProgress = gsap.quickTo(progress, "scaleX", { duration: 0.25, ease: "power2.out" });
      let lastY = window.scrollY;
      let floating = false;
      let hidden = false;
      let ticking = false;

      const update = () => {
        const y = window.scrollY;

        const shouldFloat = y > FLOAT_THRESHOLD;
        if (shouldFloat !== floating) {
          floating = shouldFloat;
          // Floating: drop down a little and tighten into a capsule
          gsap.to(bar, {
            y: floating ? 12 : 0,
            height: floating ? 58 : 64,
            maxWidth: floating ? "68rem" : "72rem",
            duration: 0.5,
            ease: "power3.out",
          });
          gsap.to(bg, { autoAlpha: floating ? 1 : 0, duration: 0.4, ease: "power2.out" });
          // The announcement bar folds away once the navbar floats
          if (promoRef.current) {
            gsap.to(promoRef.current, {
              height: floating ? 0 : "auto",
              autoAlpha: floating ? 0 : 1,
              duration: 0.4,
              ease: "power3.out",
            });
          }
        }

        const goingDown = y > lastY + 2;
        const goingUp = y < lastY - 2;
        if (goingDown && y > HIDE_THRESHOLD && !hidden && !openRef.current) {
          hidden = true;
          gsap.to(header, {
            y: -(header.offsetHeight + 24),
            duration: 0.45,
            ease: "power3.inOut",
          });
        } else if ((goingUp || y <= HIDE_THRESHOLD) && hidden) {
          hidden = false;
          gsap.to(header, { y: 0, duration: 0.45, ease: "power3.out" });
        }

        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(y / max, 1) : 0);

        // Switch to the dark style while the bar sits over a dark section
        const probe = bar.getBoundingClientRect().top + bar.offsetHeight / 2;
        const overDark = [...document.querySelectorAll<HTMLElement>("[data-nav-dark]")].some((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= probe && r.bottom >= probe;
        });
        // (The light mobile menu always uses the light style.)
        const theme = overDark && !openRef.current ? "dark" : "light";
        if (header.dataset.theme !== theme) header.dataset.theme = theme;

        lastY = y;
        ticking = false;
      };

      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      };

      update();
      window.addEventListener("scroll", onScroll, { passive: true });

      // Mobile menu
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: "power4.inOut" } })
        .set(overlay, { autoAlpha: 1 })
        .fromTo(
          overlay,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: reduceMotion ? 0 : 0.65 }
        )
        .fromTo(
          overlay.querySelectorAll(".mobile-link"),
          { yPercent: 110 },
          { yPercent: 0, duration: reduceMotion ? 0 : 0.6, stagger: 0.05, ease: "power3.out" },
          "-=0.3"
        )
        .fromTo(
          overlay.querySelectorAll(".mobile-meta"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: reduceMotion ? 0 : 0.4, ease: "power2.out" },
          "-=0.35"
        );

      return () => {
        stopWaiting();
        logo?.removeEventListener("mouseenter", redraw);
        window.removeEventListener("scroll", onScroll);
      };
    },
    { scope: headerRef }
  );

  // ── Sliding highlight pill ─────────────────────────────────────────────
  useEffect(() => {
    if (!hovering.current) moveIndicator(indicatorRef.current, active, linkEls.current);
  }, [active]);

  useEffect(() => {
    const realign = () => {
      if (!hovering.current) {
        moveIndicator(indicatorRef.current, activeRef.current, linkEls.current);
      }
    };
    document.fonts?.ready.then(realign);
    window.addEventListener("resize", realign);
    return () => window.removeEventListener("resize", realign);
  }, []);

  // ── Track the section in view on the home page ─────────────────────────
  useEffect(() => {
    if (!isHome) return;

    const ids = [...sectionLinks.map((l) => l.href.slice(2)), ...unlinkedSections];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const href = `/#${entry.target.id}`;
          setSectionActive(sectionLinks.some((l) => l.href === href) ? href : null);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isHome]);

  // ── Mobile menu open/close ─────────────────────────────────────────────
  useEffect(() => {
    const tl = menuTl.current;
    if (open) tl?.timeScale(1).play();
    else tl?.timeScale(1.4).reverse();

    const ease = "power3.inOut";
    gsap.to(lineTopRef.current, { y: open ? 3.5 : 0, rotate: open ? 45 : 0, duration: 0.4, ease });
    gsap.to(lineBottomRef.current, { y: open ? -3.5 : 0, rotate: open ? -45 : 0, duration: 0.4, ease });
    if (open) gsap.to(headerRef.current, { y: 0, duration: 0.3 });

    // Light menu → light header; on close, let the scroll handler re-pick the theme.
    if (headerRef.current) {
      if (open) headerRef.current.dataset.theme = "light";
      else window.dispatchEvent(new Event("scroll"));
    }

    document.documentElement.style.overflow = open ? "hidden" : "";
    document.querySelectorAll<HTMLElement>("main, footer, .promo-bar").forEach((el) => {
      el.inert = open;
    });
    if (!open) {
      if (overlayRef.current?.contains(document.activeElement)) menuButtonRef.current?.focus();
      return;
    }
    // Focus the first link once the overlay is visible (the open timeline reveals it).
    const focusFirst = gsap.delayedCall(0.05, () =>
      overlayRef.current?.querySelector<HTMLElement>(".mobile-link")?.focus({ preventScroll: true })
    );

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onBreakpoint = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onBreakpoint);
    return () => {
      focusFirst.kill();
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  useEffect(() => () => {
    document.documentElement.style.overflow = "";
    document.querySelectorAll<HTMLElement>("main, footer, .promo-bar").forEach((el) => {
      el.inert = false;
    });
  }, []);

  return (
    <>
      <header ref={headerRef} data-theme="light" className="site-chrome group/nav fixed inset-x-0 top-0 z-50 px-3 sm:px-6">
        {showPromo && (
          <div ref={promoRef} className="promo-bar -mx-3 overflow-hidden sm:-mx-6">
            <div className="relative flex h-9 items-center justify-center gap-2 bg-zinc-950 px-10 text-[12.5px] text-zinc-300 dark:bg-zinc-900">
              <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(40%_120%_at_50%_0%,rgba(16,185,129,0.22),transparent)]" />
              <span className="relative hidden rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30 sm:inline">
                New
              </span>
              <Link
                href="/affiliate"
                className="group/promo relative inline-flex items-center gap-1.5 truncate rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
              >
                <span className="truncate">
                  Refer a client and earn <span className="font-semibold text-white">10%</span>
                  <span className="hidden sm:inline"> of the project. Join the affiliate program</span>
                </span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 shrink-0 text-emerald-400 transition-transform duration-300 group-hover/promo:translate-x-0.5">
                  <path d="M3 8h10m0 0L9 4m4 4l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <button
                type="button"
                onClick={dismissPromo}
                aria-label="Dismiss announcement"
                className="absolute right-2 grid h-7 w-7 place-items-center rounded-full text-zinc-500 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400/60 sm:right-4"
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3 w-3">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>
        )}
        <div
          ref={barRef}
          className="invisible relative mx-auto flex h-16 max-w-6xl items-center justify-between pl-4 pr-2.5 sm:pl-5 sm:pr-3"
        >
          {/* Floating glass surface (fades in once the page scrolls) */}
          <div
            ref={bgRef}
            aria-hidden
            className="invisible absolute inset-0 -z-10 overflow-hidden rounded-full border border-black/[.07] bg-[var(--background)]/75 opacity-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_34px_-12px_rgba(0,0,0,0.2)] backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 dark:border-white/[.09] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_34px_-12px_rgba(0,0,0,0.7)] group-data-[theme=dark]/nav:border-white/[.1] group-data-[theme=dark]/nav:bg-zinc-900/70 group-data-[theme=dark]/nav:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_34px_-12px_rgba(0,0,0,0.7)]"
          >
            <div
              ref={progressRef}
              className="absolute inset-x-8 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-zinc-400 via-[var(--foreground)] to-zinc-400 opacity-60"
            />
          </div>

          <Link
            href="/#top"
            onClick={() => setOpen(false)}
            className="nav-item nav-logo flex items-center gap-3 rounded-xl text-[var(--foreground)] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-emerald-400/60 group-data-[theme=dark]/nav:text-white"
          >
            <LogoMark className="h-7 w-7 shrink-0" />
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-tight">{site.name}</span>
              <span className="mt-1 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 sm:block group-data-[theme=dark]/nav:text-zinc-400">
                {site.role}
              </span>
            </span>
            <span className="sr-only">, back to top</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
          <ul
            className="relative flex items-center"
            onMouseLeave={() => {
              hovering.current = false;
              moveIndicator(indicatorRef.current, activeRef.current, linkEls.current);
            }}
          >
            <span
              ref={indicatorRef}
              aria-hidden
              className="invisible absolute inset-y-0 left-0 rounded-full bg-black/[.05] opacity-0 transition-colors duration-300 dark:bg-white/[.08] group-data-[theme=dark]/nav:bg-white/[.1]"
            />
            {links.map((link) => {
              const isActive = active === link.href;
              return (
                <li key={link.href} className="nav-item relative">
                  <Link
                    href={link.href}
                    ref={(el) => {
                      if (el) linkEls.current.set(link.href, el);
                      else linkEls.current.delete(link.href);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    onMouseEnter={() => {
                      hovering.current = true;
                      moveIndicator(indicatorRef.current, link.href, linkEls.current);
                    }}
                    className={`group/link relative block rounded-full px-3.5 py-1.5 text-sm outline-none transition-colors duration-200 hover:text-[var(--foreground)] focus-visible:ring-2 focus-visible:ring-emerald-400/60 group-data-[theme=dark]/nav:hover:text-white ${
                      isActive
                        ? "text-[var(--foreground)] group-data-[theme=dark]/nav:text-white"
                        : "text-zinc-500 dark:text-zinc-400 group-data-[theme=dark]/nav:text-zinc-400"
                    }`}
                  >
                    {/* Label rolls up to reveal a copy on hover */}
                    <span className="relative block h-5 overflow-hidden">
                      <span className="block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover/link:-translate-y-1/2">
                        <span className="block h-5 leading-5">{link.label}</span>
                        <span aria-hidden className="block h-5 leading-5">
                          {link.label}
                        </span>
                      </span>
                    </span>
                    {link.badge && (
                      <span className="absolute -right-1 -top-1.5 rounded-full bg-emerald-400 px-1.5 py-px font-mono text-[9px] font-medium uppercase leading-[14px] tracking-wider text-emerald-950 shadow-[0_2px_8px_-2px_rgba(16,185,129,0.6)]">
                        {link.badge}
                      </span>
                    )}
                    {isActive && (
                      <span aria-hidden className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-emerald-400" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          </nav>

          <div className="flex items-center gap-3">
            <span className="nav-item hidden items-center gap-2 rounded-full border border-black/[.08] px-3 py-1.5 font-mono text-[11px] text-zinc-500 transition-colors duration-300 xl:inline-flex dark:border-white/[.1] group-data-[theme=dark]/nav:border-white/[.12] group-data-[theme=dark]/nav:text-zinc-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Available for work
            </span>

            {/* Wrapped for the same reason as the CTA below */}
            <span className="nav-item inline-flex">
              <ThemeToggle className="group-data-[theme=dark]/nav:border-white/[.12] group-data-[theme=dark]/nav:text-white group-data-[theme=dark]/nav:hover:bg-white/[.1]" />
            </span>

            {/* GSAP animates this wrapper: the link's own CSS opacity/transform
                transitions would otherwise freeze the intro tween at its start. */}
            <span className="nav-item hidden sm:inline-flex">
              <Link
                href="/#contact"
                className="group inline-flex items-center gap-1.5 rounded-full bg-[var(--foreground)] py-2 pl-4 pr-3.5 text-sm font-medium text-[var(--background)] outline-none transition-[opacity,transform,background-color,color] duration-300 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 active:scale-[0.97] sm:inline-flex group-data-[theme=dark]/nav:bg-white group-data-[theme=dark]/nav:text-zinc-950"
              >
                Get in touch
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  <path
                    d="M3 8h10m0 0L9 4m4 4l-4 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </span>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="nav-item grid h-9 w-9 place-items-center rounded-full text-[var(--foreground)] outline-none transition-colors hover:bg-black/[.05] focus-visible:ring-2 focus-visible:ring-emerald-400/60 lg:hidden dark:hover:bg-white/[.08] group-data-[theme=dark]/nav:text-white group-data-[theme=dark]/nav:hover:bg-white/[.1]"
            >
              <span className="relative block h-[9px] w-[18px]">
                <span
                  ref={lineTopRef}
                  className="absolute left-0 top-0 h-[2px] w-full rounded-full bg-current"
                />
                <span
                  ref={lineBottomRef}
                  className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-current"
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Spacer so page content starts below the fixed header */}
      <div aria-hidden className="site-chrome h-16 shrink-0" />
      {showPromo && <div aria-hidden className="site-chrome promo-spacer h-9 shrink-0" />}

      {/* Mobile / tablet menu */}
      <div
        id="mobile-menu"
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        inert={!open}
        className="site-chrome invisible fixed inset-0 z-40 flex flex-col bg-[var(--background)] px-6 pb-10 pt-28 lg:hidden"
      >
        <nav aria-label="Mobile">
        <ul className="flex flex-col gap-1">
          {links.map((link, i) => {
            const isActive = active === link.href;
            return (
              <li key={link.href} className="overflow-hidden">
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`mobile-link flex items-baseline gap-4 py-2 text-4xl font-semibold tracking-tight transition-colors ${
                    isActive ? "text-[var(--foreground)]" : "text-zinc-400 hover:text-[var(--foreground)] dark:text-zinc-500"
                  }`}
                >
                  <span className="font-mono text-xs font-normal text-zinc-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {link.label}
                  {link.badge && (
                    <span className="self-center rounded-full bg-emerald-400 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-emerald-950">
                      {link.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        </nav>

        <div className="mobile-meta mt-auto flex flex-col gap-4 border-t border-black/[.07] pt-6 dark:border-white/[.09]">
          <ThemeToggle variant="row" />
          <Link
            href="/#contact"
            onClick={() => setOpen(false)}
            className="inline-flex w-full items-center justify-center rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)]"
          >
            Get in touch
          </Link>
          <div className="flex justify-center gap-6 text-sm text-zinc-500">
            <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-[var(--foreground)]">
              GitHub
            </a>
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-[var(--foreground)]">
              LinkedIn
            </a>
            <a href={`mailto:${site.email}`} className="hover:text-[var(--foreground)]">
              Email
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
