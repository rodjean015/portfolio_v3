"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { LogoMark } from "@/app/components/Logo";

gsap.registerPlugin(DrawSVGPlugin);

/** If the next page takes longer than this, lift the curtain anyway. */
const MAX_COVER_MS = 10000;

/** What the curtain says while heading to `pathname`. */
function labelFor(pathname: string) {
  const [first, second] = pathname.split("/").filter(Boolean);
  if (!first) return "Home";
  if (first === "blog" && second) return "Opening post";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** Pages the curtain leaves alone: the admin area, API routes and files such as /resume.pdf. */
const skip = (pathname: string) =>
  pathname.startsWith("/admin") || pathname.startsWith("/api") || /\.\w+$/.test(pathname);

/**
 * Page-to-page loading screen. Catches clicks on links to another page (Next <Link> and plain
 * <a>), covers the screen with two panels, navigates, then lifts them once the new pathname
 * renders. Same-page links (#hash), new tabs, modified clicks, other sites and reduced motion
 * keep the browser's normal behaviour.
 */
export default function RouteTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  // The running cover animation, while a navigation is in flight.
  const covering = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loop = useRef<gsap.core.Tween | null>(null);

  // Only touches refs and a state setter, so it never needs to change.
  const reveal = useCallback(() => {
    const root = rootRef.current;
    const cover = covering.current;
    if (!root || !cover) return;
    covering.current = null;
    if (fallback.current) clearTimeout(fallback.current);

    const lift = () => {
      loop.current?.kill();
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(root, { autoAlpha: 0 });
            setLabel("");
          },
        })
        .to(root.querySelectorAll(".rt-content > *"), {
          y: -24,
          autoAlpha: 0,
          duration: 0.3,
          ease: "power2.in",
          stagger: 0.04,
        })
        .to(root.querySelector(".rt-top"), { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, 0.15)
        .to(root.querySelector(".rt-under"), { yPercent: -100, duration: 0.7, ease: "power4.inOut" }, 0.24);
    };
    // A fast page can arrive before the curtain has fully closed: finish closing first.
    if (cover.isActive()) cover.eventCallback("onComplete", lift);
    else lift();
  }, []);

  // The new page has rendered: lift the curtain.
  useEffect(() => {
    reveal();
  }, [pathname, reveal]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page: hash or query only
      if (skip(url.pathname) || skip(window.location.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (covering.current) {
        e.preventDefault();
        return;
      }

      // Take over from <Link>, which skips navigation when the click is already handled.
      e.preventDefault();
      const href = url.pathname + url.search + url.hash;
      setLabel(labelFor(url.pathname));

      const top = root.querySelector(".rt-top");
      const under = root.querySelector(".rt-under");
      const content = root.querySelectorAll(".rt-content > *");
      const strokes = root.querySelectorAll(".rt-logo .logo-stroke");
      const dot = root.querySelector(".rt-logo .logo-dot");
      const bar = root.querySelector(".rt-bar");

      covering.current = gsap
        .timeline({ onComplete: () => router.push(href) })
        .set(root, { autoAlpha: 1 })
        .fromTo(under, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: "power4.inOut" })
        .fromTo(top, { yPercent: 100 }, { yPercent: 0, duration: 0.55, ease: "power4.inOut" }, 0.09)
        .fromTo(content, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out", stagger: 0.06 }, 0.4)
        .fromTo(strokes, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, ease: "power2.inOut", stagger: 0.12 }, 0.4)
        .fromTo(dot, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, 0.75);

      // Indeterminate progress while the page loads.
      loop.current?.kill();
      loop.current = gsap.fromTo(
        bar,
        { xPercent: -100 },
        { xPercent: 250, duration: 1.1, ease: "power2.inOut", repeat: -1, delay: 0.5 }
      );

      if (fallback.current) clearTimeout(fallback.current);
      fallback.current = setTimeout(reveal, MAX_COVER_MS);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (fallback.current) clearTimeout(fallback.current);
    };
  }, [router, reveal]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-auto fixed inset-0 z-[150] overflow-hidden"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      {/* Emerald panel leads in and trails out behind the main one */}
      <div className="rt-under absolute inset-0 bg-emerald-400" />
      <div className="rt-top absolute inset-0 grid place-items-center bg-zinc-950 text-white">
        <div className="rt-content flex flex-col items-center text-center">
          <LogoMark className="rt-logo h-14 w-14 text-white" />
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.3em] text-zinc-400">Loading</p>
          <p className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{label}</p>
          <span className="relative mt-8 block h-px w-40 overflow-hidden bg-white/15">
            <span className="rt-bar absolute inset-y-0 left-0 w-2/5 bg-emerald-400" />
          </span>
        </div>
      </div>
      <p role="status" className="sr-only">
        {label ? `Loading ${label}` : ""}
      </p>
    </div>
  );
}
