"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Entrance motion for the blog index. The page stays a server component; this wraps it and
 * animates by class name:
 *   .bl-heading       words rise out of a slant
 *   .bl-fade          fades up
 *   .bl-feature       featured post: .bl-curtain sweeps off, .bl-zoom settles, then .bl-text children
 *   .bl-card          grid post: uncovered from the bottom, with its own .bl-curtain sweep
 * Links keep their CSS hover transitions, so GSAP only touches wrappers and inner layers.
 */
export default function BlogMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(".bl-heading", {
          type: "words",
          mask: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 110,
              skewY: 8,
              transformOrigin: "0% 100%",
              duration: 1,
              ease: "expo.out",
              stagger: 0.07,
            }),
        });

        gsap.from(".bl-fade", { y: 18, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.1, delay: 0.25 });

        // Featured post: emerald curtain wipes off the cover, image settles, text follows.
        const feature = ref.current?.querySelector<HTMLElement>(".bl-feature");
        if (feature) {
          gsap
            .timeline({ delay: 0.35, defaults: { ease: "power4.inOut" } })
            .from(feature, { y: 40, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
            .fromTo(feature.querySelector(".bl-curtain"), { scaleX: 1 }, { scaleX: 0, duration: 1 }, 0.25)
            .from(feature.querySelector(".bl-zoom"), { scale: 1.18, duration: 1.4, ease: "power3.out" }, 0.45)
            .from(
              feature.querySelectorAll(".bl-text > *"),
              { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" },
              0.55
            );
        }

        // Grid posts: each is uncovered from the bottom as it scrolls in.
        gsap.set(".bl-card", { clipPath: "inset(100% 0% 0% 0% round 24px)" });
        ScrollTrigger.batch(".bl-card", {
          start: "top 90%",
          once: true,
          onEnter: (batch) => {
            (batch as HTMLElement[]).forEach((card, i) => {
              const delay = i * 0.12;
              gsap.to(card, {
                clipPath: "inset(0% 0% 0% 0% round 24px)",
                duration: 1,
                delay,
                ease: "power4.out",
                clearProps: "clipPath",
              });
              gsap.fromTo(
                card.querySelector(".bl-curtain"),
                { scaleX: 1 },
                { scaleX: 0, duration: 0.9, delay: delay + 0.25, ease: "power4.inOut" }
              );
              gsap.from(card.querySelector(".bl-zoom"), {
                scale: 1.2,
                duration: 1.3,
                delay: delay + 0.3,
                ease: "power3.out",
              });
            });
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return <div ref={ref}>{children}</div>;
}
