"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { markIntroReady } from "../lib/intro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

const PANELS = 5;
const MAX_WAIT = 6000; // never hold the page longer than this, even if an asset stalls

/** sessionStorage key: set once the preloader has played; read by the inline script in layout.tsx */
export const SEEN_KEY = "jh-preloaded";

/** Resolves when the window has loaded (fonts + eager images) or the safety timeout passes */
function pageLoaded() {
  const load = new Promise<void>((res) => {
    if (document.readyState === "complete") res();
    else window.addEventListener("load", () => res(), { once: true });
  });
  return Promise.race([
    Promise.all([load, document.fonts.ready]),
    new Promise((res) => setTimeout(res, MAX_WAIT)),
  ]);
}

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useGSAP(
    (_, contextSafe) => {
      const html = document.documentElement;

      // Repeat visit in this session: the head script already hid the overlay before first paint
      if (html.classList.contains("pl-seen")) {
        markIntroReady();
        return;
      }

      html.classList.add("overflow-hidden");
      let cancelled = false; // promises from a cleaned-up run must not fire
      const cleanup = () => {
        cancelled = true;
        html.classList.remove("overflow-hidden");
      };
      gsap.set(".pl-content", { autoAlpha: 1 });

      const finish = () => {
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          // storage unavailable (private mode etc.): the preloader just plays again next time
        }
        html.classList.remove("overflow-hidden");
        setDone(true);
        ScrollTrigger.refresh();
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const counterEl = root.current?.querySelector<HTMLElement>(".pl-count");
      const count = { n: 0 };
      const render = () => {
        const n = Math.round(count.n);
        if (counterEl) counterEl.textContent = String(n).padStart(3, "0");
        root.current?.setAttribute("aria-valuenow", String(n));
      };

      /* ---------- Reduced motion: wait for the load, then a plain fade ---------- */
      if (reduce) {
        pageLoaded().then(
          contextSafe!(() => {
            if (cancelled) return;
            count.n = 100;
            render();
            markIntroReady();
            gsap.to(root.current, { autoAlpha: 0, duration: 0.4, onComplete: finish });
          }),
        );
        return cleanup;
      }

      /* ---------- Entrance ---------- */
      const name = SplitText.create(".pl-name", { type: "chars", mask: "chars" });
      const intro = gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".pl-ring", { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" })
        .from(".pl-mono", { autoAlpha: 0, scale: 0.85, duration: 0.8 }, 0.35)
        .from(name.chars, { yPercent: 110, duration: 0.9, stagger: 0.035, ease: "expo.out" }, 0.45)
        .from(".pl-tag", { autoAlpha: 0, y: 10, duration: 0.7 }, 0.9)
        .from(".pl-meta", { autoAlpha: 0, duration: 0.6, stagger: 0.1 }, 0.3);

      /* ---------- Progress: climbs to 90 on its own, the last 10 wait for the real load ---------- */
      const progress = gsap.timeline({ onUpdate: render });
      progress
        .to(count, { n: 90, duration: 1.8, ease: "power2.inOut" })
        .to(".pl-bar", { scaleX: 0.9, duration: 1.8, ease: "power2.inOut" }, 0);

      /* ---------- Exit: content lifts, panels part like curtains, navy layer follows ---------- */
      const exit = contextSafe!(() => {
        gsap
          .timeline({ defaults: { ease: "power3.inOut" }, onComplete: finish })
          .to(count, { n: 100, duration: 0.4, ease: "power2.out", onUpdate: render })
          .to(".pl-bar", { scaleX: 1, duration: 0.4, ease: "power2.out" }, "<")
          .to(name.chars, { yPercent: -110, duration: 0.45, stagger: 0.015, ease: "power3.in" }, "-=0.05")
          .to([".pl-emblem", ".pl-tag", ".pl-meta", ".pl-count-wrap"], { autoAlpha: 0, y: -20, duration: 0.4, ease: "power2.in" }, "<")
          .to(".pl-panel", { yPercent: -100, duration: 0.8, stagger: { each: 0.05, from: "center" }, ease: "power3.inOut" }, "<0.25")
          .add(markIntroReady, "<0.25") // hero + navbar start as the curtains open
          .to(".pl-under", { yPercent: -100, duration: 0.8, ease: "power3.inOut" }, "<0.1");
      });

      let left = 2; // exit once both the minimum show-time and the page load are done
      const ready = () => !cancelled && --left === 0 && exit();
      Promise.all([intro.then(), progress.then()]).then(ready);
      pageLoaded().then(ready);

      return cleanup;
    },
    { scope: root },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      role="progressbar"
      aria-label="Loading Hansen Partners"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="pl fixed inset-0 z-[100] text-foreground"
    >
      <noscript>
        <style>{".pl{display:none!important}"}</style>
      </noscript>

      {/* Second layer that trails the panels for a little depth */}
      <div aria-hidden className="pl-under absolute inset-0 bg-navy" />
      <div aria-hidden className="absolute inset-0 flex">
        {Array.from({ length: PANELS }, (_, i) => (
          <div key={i} className="pl-panel -mx-px h-full flex-1 bg-background" />
        ))}
      </div>

      <div className="pl-content invisible absolute inset-0 flex flex-col">
        {/* Centre: monogram + name */}
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="pl-emblem relative grid size-24 place-items-center lg:size-28">
            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
              <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="0.75" className="text-foreground/10" />
              <circle cx="50" cy="50" r="48" fill="none" stroke="#c9a96e" strokeWidth="1" className="pl-ring" />
            </svg>
            <span className="pl-mono font-display text-4xl text-gold lg:text-5xl">JH</span>
          </div>
          <p className="pl-name mt-8 whitespace-nowrap font-display text-4xl leading-tight tracking-wide sm:text-5xl lg:text-6xl">
            Hansen Partners
          </p>
          <p className="pl-tag mt-4 text-[10px] font-medium uppercase tracking-[0.4em] text-gold sm:text-[11px]">
            Tri Valley · Luxury Real Estate
          </p>
        </div>

        {/* Bottom: counter + progress */}
        <div className="px-6 pb-8 lg:px-10 lg:pb-10">
          <div className="flex items-end justify-between gap-6">
            <p className="pl-meta hidden text-[11px] uppercase tracking-[0.3em] text-foreground/40 sm:block">
              Pleasanton, California
            </p>
            <p className="pl-count-wrap ml-auto font-display leading-none tabular-nums">
              <span className="pl-count text-6xl lg:text-8xl">000</span>
              <span className="ml-1 align-top text-xl text-gold lg:text-2xl">%</span>
            </p>
          </div>
          <div className="pl-meta mt-6 h-px w-full bg-foreground/10">
            <div className="pl-bar h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
