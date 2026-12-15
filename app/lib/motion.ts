import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pause endless (repeat: -1) animations while their section is off-screen, so the
 * GSAP ticker isn't restyling invisible elements every frame. Returns the trigger;
 * it is reverted along with the surrounding useGSAP / matchMedia context.
 */
export function pauseWhenOffscreen(trigger: Element | string, animations: gsap.core.Animation[]) {
  const st = ScrollTrigger.create({
    trigger,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => animations.forEach((a) => (self.isActive ? a.resume() : a.pause())),
  });
  if (!st.isActive) animations.forEach((a) => a.pause());
  return st;
}
