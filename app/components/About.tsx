"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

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
        gsap.set(words, { yPercent: 110, autoAlpha: 1 });
        gsap.set(words[0], { yPercent: 0 });
        const cycle = gsap.timeline({ repeat: -1, paused: true });
        words.forEach((word, i) => {
          const next = words[(i + 1) % words.length];
          cycle
            .to(word, { yPercent: -110, duration: 0.7, ease: "power3.inOut" }, `+=1.4`)
            .fromTo(
              next,
              { yPercent: 110 },
              // immediateRender off: otherwise the loop-back step hides the first word before playback
              { yPercent: 0, duration: 0.7, ease: "power3.inOut", immediateRender: false },
              "<",
            );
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
        gsap.from(".ab-quote-sub", {
          y: 20,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ab-quote-sub", start: "top 90%", once: true },
        });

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
      <div aria-hidden className="pointer-events-none absolute -left-40 top-1/3 size-[40rem] rounded-full bg-navy/40 blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-20 px-6 py-28 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-40">
        {/* Portrait */}
        <div className="relative lg:col-span-5">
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

          <p className="ab-reveal mt-8 text-[15px] leading-relaxed text-foreground/65">
            In a word, more of everything you should expect when you buy or sell your home, backed
            by over 33 years of Tri Valley real estate experience.
          </p>
        </div>
      </div>

      {/* Pull quote */}
      <div className="relative border-t border-foreground/10">
        <div className="ab-quote mx-auto max-w-5xl px-6 py-24 text-center lg:py-32">
          <p className="font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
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
        </div>
      </div>
    </section>
  );
}
