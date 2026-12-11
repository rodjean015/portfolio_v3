"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { sendContactMessage, type ContactState } from "@/app/lib/contact-action";
import { TOPICS } from "@/app/lib/contact-topics";

gsap.registerPlugin(DrawSVGPlugin);

const initialState: ContactState = { status: "idle", message: "" };

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition-[border-color,background-color,box-shadow] duration-300 hover:border-white/20 focus:border-emerald-400/60 focus:bg-white/[.06] focus:ring-4 focus:ring-emerald-400/10 aria-[invalid=true]:border-rose-400/60";

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1.5 text-xs text-rose-300">
      {text}
    </p>
  );
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const rootRef = useRef<HTMLDivElement>(null);
  const magnetRef = useRef<HTMLSpanElement>(null);
  const values = state.values;

  // Error: nudge the send button. Success: animate the confirmation in.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduceMotion()) return;
    if (state.status === "error") {
      gsap.fromTo(
        root.querySelector(".cf-submit"),
        { x: -10 },
        { x: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" }
      );
    }
    if (state.status === "success") {
      const q = gsap.utils.selector(root);
      gsap
        .timeline()
        .from(q(".cf-success-ring"), { scale: 0, duration: 0.6, ease: "back.out(2)" })
        .fromTo(q(".cf-success-check"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.5, ease: "power2.out" }, "-=0.2")
        .from(q(".cf-success-text"), { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, "-=0.2");
    }
  }, [state]);

  // Magnetic send button (mouse/trackpad only)
  useEffect(() => {
    const magnet = magnetRef.current;
    const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!magnet || !hasHover || reduceMotion()) return;
    const x = gsap.quickTo(magnet, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(magnet, "y", { duration: 0.5, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      const r = magnet.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.25);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    };
    const onLeave = () => {
      x(0);
      y(0);
    };
    magnet.addEventListener("pointermove", onMove);
    magnet.addEventListener("pointerleave", onLeave);
    return () => {
      magnet.removeEventListener("pointermove", onMove);
      magnet.removeEventListener("pointerleave", onLeave);
    };
  }, [state.status]);

  if (state.status === "success") {
    return (
      <div ref={rootRef} className="flex min-h-[26rem] flex-col items-center justify-center text-center" aria-live="polite">
        <span className="cf-success-ring grid h-20 w-20 place-items-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-400/40">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-9 w-9 text-emerald-400">
            <path className="cf-success-check" d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p className="cf-success-text mt-6 text-2xl font-semibold tracking-tight text-white">Message sent</p>
        <p className="cf-success-text mt-2 max-w-xs text-sm leading-6 text-zinc-400">{state.message}</p>
        <button
          type="button"
          onClick={onReset}
          className="cf-success-text mt-8 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <div ref={rootRef}>
      <form action={formAction} noValidate className="relative flex flex-col gap-5">
        {/* Honeypot: hidden from people, tempting to bots */}
        <div aria-hidden className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-name" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              Name
            </label>
            <input
              id="cf-name"
              name="name"
              autoComplete="name"
              placeholder="Jane Doe"
              defaultValue={values?.name}
              aria-invalid={Boolean(state.errors?.name)}
              aria-describedby={state.errors?.name ? "cf-name-error" : undefined}
              className={inputClass}
            />
            <FieldError id="cf-name-error" text={state.errors?.name} />
          </div>
          <div>
            <label htmlFor="cf-email" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              Email
            </label>
            <input
              id="cf-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="jane@company.com"
              defaultValue={values?.email}
              aria-invalid={Boolean(state.errors?.email)}
              aria-describedby={state.errors?.email ? "cf-email-error" : undefined}
              className={inputClass}
            />
            <FieldError id="cf-email-error" text={state.errors?.email} />
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
            What&apos;s it about?
          </legend>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((topic, i) => (
              <label key={topic} className="cursor-pointer">
                <input
                  type="radio"
                  name="topic"
                  value={topic}
                  defaultChecked={values ? values.topic === topic : i === 0}
                  className="peer sr-only"
                />
                <span className="block rounded-full border border-white/10 px-3.5 py-1.5 text-xs text-zinc-400 transition-colors duration-200 hover:border-white/25 hover:text-zinc-200 peer-checked:border-emerald-400/60 peer-checked:bg-emerald-400/10 peer-checked:text-emerald-300 peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400/60">
                  {topic}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="cf-message" className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
            Message
          </label>
          <textarea
            id="cf-message"
            name="message"
            rows={5}
            placeholder="Tell me about your project, timeline and goals…"
            defaultValue={values?.message}
            aria-invalid={Boolean(state.errors?.message)}
            aria-describedby={state.errors?.message ? "cf-message-error" : undefined}
            className={`${inputClass} resize-none leading-6`}
          />
          <FieldError id="cf-message-error" text={state.errors?.message} />
        </div>

        <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className={`text-xs ${state.status === "error" ? "text-rose-300" : "text-zinc-500"}`}>
            {state.status === "error" ? state.message : "I usually reply within a day or two."}
          </p>
          {/* Magnet wrapper moves; the button keeps its own CSS transitions */}
          <span ref={magnetRef} className="cf-submit inline-flex">
            <button
              type="submit"
              disabled={pending}
              className="group inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-[0_12px_30px_-10px_rgba(52,211,153,0.6)] outline-none transition-[background-color,opacity,transform] duration-300 hover:bg-emerald-300 focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.97] disabled:cursor-wait disabled:opacity-70"
            >
              {pending ? (
                <>
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-4 w-4 animate-spin">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  Sending…
                </>
              ) : (
                <>
                  Send message
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <path d="M5 11l6-6m0 0H6m5 0v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </>
              )}
            </button>
          </span>
        </div>
      </form>
    </div>
  );
}

/** Contact form; "Send another" remounts it to start fresh. */
export default function ContactForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} onReset={() => setRound((r) => r + 1)} />;
}
