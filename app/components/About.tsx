"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

const MORE = ["service", "resources", "integrity", "global reach"];
const SHUTTERS = 5;

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* 1. Portrait: shutter panels part from the centre while the photo settles */
        gsap
          .timeline({ scrollTrigger: { trigger: ".ab-portrait", start: "top 75%", once: true } })
          .to(".ab-shutter", {
            scaleY: 0,
            duration: 1.1,
            ease: "power4.inOut",
            stagger: { each: 0.09, from: "center" },
          })
          .from(".ab-portrait-img", { scale: 1.35, duration: 1.8, ease: "power3.out" }, 0)
          .from(".ab-caption", { x: -40, rotate: -4, autoAlpha: 0, duration: 1, ease: "back.out(1.4)" }, 0.8);

        // Gentle drift of the photo within its frame while scrolling past
        gsap.fromTo(
          ".ab-portrait-inner",
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: ".ab-portrait", start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        // Medallion: pops in with the portrait, counts to 33, its text ring turns slowly
        // (an extra turn is added by scrolling, on a separate wrapper so the two don't fight)
        const years = root.current?.querySelector<HTMLElement>(".ab-years");
        const yearCount = { n: 0 };
        if (years) years.textContent = "0";
        gsap
          .timeline({ scrollTrigger: { trigger: ".ab-portrait", start: "top 75%", once: true }, delay: 0.7 })
          .from(".ab-medal", { scale: 0, rotate: -90, duration: 1, ease: "back.out(1.6)" })
          .to(yearCount, {
            n: 33,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => void (years && (years.textContent = String(Math.round(yearCount.n)))),
          }, "<0.3");
        gsap.to(".ab-medal-ring", { rotation: 360, duration: 24, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
        gsap.fromTo(
          ".ab-medal-spin",
          { rotation: -60 },
          {
            rotation: 60,
            ease: "none",
            transformOrigin: "50% 50%",
            scrollTrigger: { trigger: ".ab-portrait", start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        // Ambient: the navy glow drifts
        gsap.to(".ab-blob", { x: 140, y: -90, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 });

        /* 2. Copy: lines rise out of a mask */
        gsap.utils.toArray<HTMLElement>(".ab-reveal").forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                duration: 1,
                ease: "power4.out",
                stagger: 0.08,
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
              }),
          });
        });

        /* 3. Rotating "More ___" words: cycles only while the line is on screen */
        const words = gsap.utils.toArray<HTMLElement>(".ab-more-word");
        const bars = gsap.utils.toArray<HTMLElement>(".ab-more-bar");
        gsap.set(words, { yPercent: 110, autoAlpha: 1 });
        gsap.set(words[0], { yPercent: 0 });
        gsap.set(bars, { scaleX: 0, transformOrigin: "left center" });
        const cycle = gsap.timeline({ repeat: -1, paused: true });
        cycle.set(bars, { scaleX: 0 }, 0); // every loop starts with empty bars
        words.forEach((word, i) => {
          const next = words[(i + 1) % words.length];
          cycle
            // the word's bar fills while it's on show, then the word rolls away
            .fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "none", immediateRender: false })
            // -140, not -110: the clip leaves room above the line, so descenders (g, y) would peek through
            .to(word, { yPercent: -140, duration: 0.7, ease: "power3.inOut" })
            .fromTo(
              next,
              { yPercent: 110 },
              // immediateRender off: otherwise the loop-back step hides the first word before playback
              { yPercent: 0, duration: 0.7, ease: "power3.inOut", immediateRender: false },
              "<",
            );
          // wrapping back to the first word: the bars empty together
          if (i === words.length - 1) cycle.to(bars, { scaleX: 0, duration: 0.5, ease: "power2.in" }, "<");
        });
        ScrollTrigger.create({
          trigger: ".ab-more",
          start: "top 90%",
          end: "bottom 10%",
          onToggle: (self) => (self.isActive ? cycle.play() : cycle.pause()),
        });

        /* 4. Pull quote: a gold highlighter sweeps behind the key words */
        gsap.fromTo(
          ".ab-highlight",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: ".ab-quote", start: "top 80%", end: "top 40%", scrub: true },
          },
        );
        gsap.fromTo(
          ".ab-qglyph",
          { yPercent: 25, rotate: -10, opacity: 0 },
          {
            yPercent: -20,
            rotate: 6,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: ".ab-quote", start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        gsap
          .timeline({ scrollTrigger: { trigger: ".ab-quote-sub", start: "top 90%", once: true } })
          .from(".ab-quote-sub", { y: 20, autoAlpha: 0, duration: 0.9, ease: "power3.out" })
          .from(".ab-sign-name", { y: 16, autoAlpha: 0, duration: 0.8, ease: "power3.out" }, "-=0.4")
          .from(".ab-sign-line", { drawSVG: "0%", duration: 1, ease: "power2.inOut" }, "-=0.4");

        /* 5. Reading progress: gold spine grows alongside the copy */
        gsap.fromTo(
          ".ab-spine",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: ".ab-copy", start: "top 70%", end: "bottom 60%", scrub: true },
          },
        );
      });

      /* 6. Portrait on mouse devices: tilts toward the cursor with a soft moving light */
      mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", (ctx) => {
        const area = root.current?.querySelector<HTMLElement>(".ab-tilt");
        if (!area) return;
        const addSafe = ctx.add.bind(ctx) as unknown as (name: string, fn: () => void) => () => void;
        gsap.set(area, { transformPerspective: 1100 });
        const rotX = gsap.quickTo(area, "rotationX", { duration: 0.8, ease: "power3.out" });
        const rotY = gsap.quickTo(area, "rotationY", { duration: 0.8, ease: "power3.out" });
        const setX = gsap.quickSetter(".ab-shine", "--sx", "%");
        const setY = gsap.quickSetter(".ab-shine", "--sy", "%");
        const move = (e: PointerEvent) => {
          const r = area.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          rotY((px - 0.5) * 8);
          rotX((0.5 - py) * 8);
          setX(px * 100);
          setY(py * 100);
        };
        const enter = addSafe("shineIn", () => gsap.to(".ab-shine", { opacity: 1, duration: 0.5 }));
        const leave = addSafe("shineOut", () => {
          rotX(0);
          rotY(0);
          gsap.to(".ab-shine", { opacity: 0, duration: 0.6 });
        });
        area.addEventListener("pointermove", move);
        area.addEventListener("pointerenter", enter);
        area.addEventListener("pointerleave", leave);
        return () => {
          area.removeEventListener("pointermove", move);
          area.removeEventListener("pointerenter", enter);
          area.removeEventListener("pointerleave", leave);
        };
      });

      // Reduced motion: no shutters, and show the first rotating word only
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".ab-shutter", { scaleY: 0 });
        gsap.set(".ab-highlight", { scaleX: 1 });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="relative overflow-hidden bg-background text-foreground">
      <div aria-hidden className="ab-blob pointer-events-none absolute -left-40 top-1/3 size-[40rem] rounded-full bg-navy/40 blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-20 px-6 py-28 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-40">
        {/* Portrait */}
        <div className="ab-tilt relative lg:col-span-5">
          <div className="ab-portrait relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy">
            <div className="ab-portrait-inner absolute -inset-y-[8%] inset-x-0">
              <Image
                src="/images/pic2.png"
                alt="Portrait of Julie Hansen-Orvis"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="ab-portrait-img object-cover"
              />
            </div>
            <div aria-hidden className="absolute inset-0 flex">
              {Array.from({ length: SHUTTERS }, (_, i) => (
                <span key={i} className="ab-shutter h-full flex-1 origin-top bg-navy" />
              ))}
            </div>
            {/* Soft light that follows the cursor (position set from GSAP through CSS variables) */}
            <div
              aria-hidden
              className="ab-shine pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light"
              style={{ background: "radial-gradient(circle at var(--sx, 50%) var(--sy, 50%), rgba(255,255,255,0.55), transparent 55%)" }}
            />
          </div>

          {/* Medallion: "Over 33 years" */}
          <div className="ab-medal absolute -left-2 -top-8 size-28 sm:-left-8 sm:size-32" role="img" aria-label="Over 33 years of Tri Valley real estate">
            <div className="ab-medal-spin absolute inset-0">
              <svg aria-hidden viewBox="0 0 120 120" className="ab-medal-ring absolute inset-0 size-full">
                <circle cx="60" cy="60" r="59" className="fill-gold" />
                <defs>
                  <path id="ab-medal-path" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text className="fill-background uppercase" style={{ fontSize: 9, fontWeight: 600 }}>
                  <textPath href="#ab-medal-path" textLength={276} lengthAdjust="spacing">
                    Over 33 years · Tri Valley real estate ·
                  </textPath>
                </text>
              </svg>
            </div>
            <p aria-hidden className="absolute inset-0 grid place-content-center text-center text-background">
              <span className="font-display text-3xl font-semibold leading-none tabular-nums sm:text-4xl">
                <span className="ab-years">33</span>+
              </span>
              <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.3em]">Years</span>
            </p>
          </div>

          <div className="ab-caption absolute -bottom-8 right-4 rounded-2xl border border-foreground/10 bg-background/80 px-6 py-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:-right-6">
            <p className="font-display text-2xl">Julie Hansen-Orvis</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-gold">CA DRE# 00934447</p>
          </div>
        </div>

        {/* Copy */}
        <div className="ab-copy relative lg:col-span-6 lg:col-start-7 lg:pl-10">
          <div aria-hidden className="absolute inset-y-0 left-0 hidden w-px bg-foreground/10 lg:block">
            <div className="ab-spine h-full w-full origin-top bg-gold" style={{ transform: "scaleY(0)" }} />
          </div>

          <p className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-medium uppercase tracking-[0.4em] text-gold">About Us</span>
          </p>
          <h2 className="ab-reveal font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            The Julie Hansen Partnership
          </h2>
          <p className="ab-reveal mt-8 text-[15px] leading-relaxed text-foreground/65">
            An elite group of the East Bay&apos;s most talented and visionary real estate professionals
            came together with one belief: buyers and sellers deserve more from their real estate
            company.
          </p>

          <p className="ab-more mt-10 font-display text-4xl leading-tight sm:text-5xl" aria-label={`More ${MORE.join(", more ")}.`}>
            <span aria-hidden>More </span>
            <span aria-hidden className="relative inline-grid italic text-gold [clip-path:inset(-0.1em_-0.2em_0_-0.2em)]">
              {MORE.map((w, i) => (
                <span
                  key={w}
                  className={`ab-more-word col-start-1 row-start-1 pb-1 ${i === 0 ? "" : "invisible"}`}
                >
                  {w}.
                </span>
              ))}
            </span>
          </p>
          <div aria-hidden className="mt-5 flex gap-2">
            {MORE.map((w) => (
              <span key={w} className="h-px w-10 bg-foreground/15">
                <span className="ab-more-bar block h-full bg-gold" />
              </span>
            ))}
          </div>

          <p className="ab-reveal mt-8 text-[15px] leading-relaxed text-foreground/65">
            In a word, more of everything you should expect when you buy or sell your home, backed
            by over 33 years of Tri Valley real estate experience.
          </p>
        </div>
      </div>

      {/* Pull quote */}
      <div className="relative border-t border-foreground/10">
        <div className="ab-quote relative mx-auto max-w-5xl px-6 py-24 text-center lg:py-32">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
            <span className="ab-qglyph block font-display text-[16rem] leading-none text-gold/15 sm:text-[22rem]">&ldquo;</span>
          </div>
          <p className="relative font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
            &ldquo;Who you work with{" "}
            <span className="relative inline-block whitespace-nowrap px-2">
              <span
                aria-hidden
                className="ab-highlight absolute inset-x-0 bottom-[0.1em] top-[0.62em] origin-left rounded-full bg-gold/25"
                style={{ transform: "scaleX(0)" }}
              />
              <span className="relative italic text-gold">does matter.</span>
            </span>
            &rdquo;
          </p>
          <p className="ab-quote-sub mx-auto mt-8 max-w-xl text-[15px] leading-relaxed text-foreground/60">
            We think of it before a need even arises. Because that is just what we do.
          </p>
          <div className="mt-10 inline-flex flex-col items-center">
            <span className="ab-sign-name font-display text-2xl italic text-gold">Hansen Partners</span>
            <svg aria-hidden viewBox="0 0 160 10" className="mt-1 h-2.5 w-40" preserveAspectRatio="none">
              <path className="ab-sign-line" d="M3 6C40 2 90 2 157 5" fill="none" stroke="var(--gold)" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
