"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { whenIntroReady } from "../lib/intro";

gsap.registerPlugin(useGSAP);

const SLIDES = [
  { src: "/images/bg3.png", alt: "Modern white estate with glass walls beside a lit pool at dusk", caption: "Modern Architecture" },
  { src: "/images/bg2.png", alt: "Resort-style courtyard with a glowing blue pool and open lounge", caption: "Resort-Style Living" },
  { src: "/images/bg1.png", alt: "Stone villa with timber balcony, poolside loungers and tropical garden", caption: "Private Retreats" },
];

const STATS = [
  { value: 33, suffix: "+", label: "Years of real estate success" },
  { value: 50, suffix: "+", label: "Countries reached" },
  { value: 70, suffix: "M+", label: "Potential buyers worldwide" },
];

const HEADLINE = ["Elevating Your", "Real Estate"];
const SLIDE_SECONDS = 6;
const FADE_SECONDS = 1.4;

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduced: "(prefers-reduced-motion: reduce)",
          finePointer: "(pointer: fine)",
        },
        (ctx) => {
          const { motion, finePointer } = ctx.conditions as Record<string, boolean>;
          gsap.set(root.current, { autoAlpha: 1 });
          if (!motion) return;

          /* ---------- Intro timeline ---------- */
          // Paused until the preloader lifts (see lib/intro)
          const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: 0.9 } });

          tl.fromTo(
              ".hero-frame",
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" },
              0.1,
            )
            .from(".hero-eyebrow-line", { scaleX: 0, transformOrigin: "left center", duration: 0.8 }, 0.45)
            .from(".hero-eyebrow-text", { x: -12, autoAlpha: 0 }, "<0.2")
            .from(".hero-line", { yPercent: 115, duration: 1.2, stagger: 0.12, ease: "expo.out" }, 0.55)
            .from(".hero-copy", { y: 24, autoAlpha: 0 }, "-=0.75")
            .from(".hero-cta", { y: 18, autoAlpha: 0, stagger: 0.1 }, "<0.15")
            .from(".hero-stat", { y: 18, autoAlpha: 0, stagger: 0.1 }, "<0.15")
            .from(".hero-badge", { y: 24, autoAlpha: 0, duration: 1 }, "-=0.6")
            .from(".hero-caption", { autoAlpha: 0 }, "<")
            .from(".hero-scroll", { autoAlpha: 0 }, "<0.2");

          // Count-up for the stats, started alongside their fade-in.
          gsap.utils.toArray<HTMLElement>(".hero-stat-value").forEach((el) => {
            const target = Number(el.dataset.value);
            const counter = { n: 0 };
            el.textContent = "0";
            tl.to(
              counter,
              {
                n: target,
                duration: 1.8,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = String(Math.round(counter.n));
                },
              },
              "<",
            );
          });

          gsap.to(".hero-scroll-dot", {
            y: 18,
            autoAlpha: 0,
            duration: 1.4,
            ease: "power1.in",
            repeat: -1,
            delay: 2.5,
          });

          /* ---------- Slideshow (crossfade + slow zoom) ---------- */
          const slides = gsap.utils.toArray<HTMLElement>(".hero-slide");
          const captions = gsap.utils.toArray<HTMLElement>(".hero-caption-text");
          const counterEl = root.current?.querySelector<HTMLElement>(".hero-counter");
          let current = 0;

          gsap.set(slides, { autoAlpha: 0, zIndex: 0 });
          gsap.set(slides[0], { autoAlpha: 1, zIndex: 1 });
          gsap.set(captions, { autoAlpha: 0, y: 8 });
          gsap.set(captions[0], { autoAlpha: 1, y: 0 });

          const zoomAndProgress = (i: number, delay = 0) => {
            gsap.fromTo(
              slides[i].querySelector("img"),
              { scale: 1.18 },
              { scale: 1, duration: SLIDE_SECONDS + FADE_SECONDS + 1, ease: "none", delay },
            );
            gsap.fromTo(
              ".hero-progress",
              { scaleX: 0 },
              { scaleX: 1, duration: SLIDE_SECONDS, ease: "none", delay },
            );
          };

          // Named ctx.add() returns a context-safe wrapper without running it (its typing says void),
          // so tweens created later from delayed callbacks are still cleaned up on unmount.
          const addSafe = ctx.add.bind(ctx) as unknown as (name: string, fn: () => void) => () => void;
          const showNext = addSafe("showNext", () => {
            const prev = current;
            current = (current + 1) % slides.length;

            gsap.set(slides[current], { zIndex: 2, autoAlpha: 0 });
            gsap.set(slides[prev], { zIndex: 1 });
            gsap.to(slides[current], {
              autoAlpha: 1,
              duration: FADE_SECONDS,
              ease: "power2.inOut",
              onComplete: () => gsap.set(slides[prev], { autoAlpha: 0, zIndex: 0 }),
            });

            gsap.to(captions[prev], { autoAlpha: 0, y: -8, duration: 0.5, ease: "power2.in" });
            gsap.fromTo(
              captions[current],
              { autoAlpha: 0, y: 8 },
              { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.45, ease: "power2.out" },
            );
            if (counterEl) counterEl.textContent = String(current + 1).padStart(2, "0");

            zoomAndProgress(current);
            gsap.delayedCall(SLIDE_SECONDS, showNext);
          });

          const start = addSafe("start", () => {
            tl.play();
            zoomAndProgress(0, 0.1);
            gsap.delayedCall(SLIDE_SECONDS + 0.1, showNext);
          });
          const offIntro = whenIntroReady(start);

          /* ---------- Subtle mouse parallax ---------- */
          if (!finePointer) return offIntro;
          const frameX = gsap.quickTo(".hero-media", "x", { duration: 1.2, ease: "power3.out" });
          const frameY = gsap.quickTo(".hero-media", "y", { duration: 1.2, ease: "power3.out" });
          const badgeX = gsap.quickTo(".hero-badge", "x", { duration: 1.4, ease: "power3.out" });
          const badgeY = gsap.quickTo(".hero-badge", "y", { duration: 1.4, ease: "power3.out" });

          const onMove = (e: PointerEvent) => {
            const dx = e.clientX / window.innerWidth - 0.5;
            const dy = e.clientY / window.innerHeight - 0.5;
            frameX(dx * -14);
            frameY(dy * -14);
            badgeX(dx * 22);
            badgeY(dy * 22);
          };
          const el = root.current;
          el?.addEventListener("pointermove", onMove);
          return () => {
            offIntro();
            el?.removeEventListener("pointermove", onMove);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      className="hero-root invisible relative isolate flex min-h-svh flex-col overflow-hidden bg-background text-foreground"
    >
      <noscript>
        <style>{".hero-root{visibility:visible!important}"}</style>
      </noscript>

      {/* Background atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-1/4 top-0 h-[70vh] w-[70vw] rounded-full bg-navy/50 blur-[140px]" />
        <div className="absolute -bottom-1/3 right-0 h-[60vh] w-[50vw] rounded-full bg-navy/30 blur-[160px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:calc(100%/6)_100%]" />
      </div>


      {/* Content */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-center items-center gap-14 px-6 pb-20 pt-28 lg:pt-32 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pb-24"
      >
        <div className="min-w-0 lg:col-span-6">
          <p className="mb-8 flex items-center gap-4">
            <span className="hero-eyebrow-line h-px w-12 bg-gold" />
            <span className="hero-eyebrow-text text-[11px] font-medium uppercase tracking-[0.4em] text-gold">
              Tri Valley · Bay Area
            </span>
          </p>

          <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl xl:text-[5.5rem]">
            {HEADLINE.map((line) => (
              <span key={line} className="block overflow-hidden pb-1">
                <span className="hero-line block">{line}</span>
              </span>
            ))}
            <span className="block overflow-hidden pb-2">
              <span className="hero-line block italic text-gold">Success</span>
            </span>
          </h1>

          <p className="hero-copy mt-8 max-w-lg text-[15px] leading-relaxed text-foreground/65">
            We turn every property into a story worth telling. A complete marketing plan of digital
            strategy, traditional channels and global syndication puts your home in front of the right
            buyers, locally, nationally and internationally.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="hero-cta group inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-foreground"
            >
              Work With Us
              <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 transition-transform group-hover:translate-x-1">
                <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </a>
            <a
              href="#services"
              className="hero-cta inline-flex items-center rounded-full border border-foreground/25 px-7 py-4 text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:border-gold hover:text-gold"
            >
              Our Services
            </a>
          </div>

          <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-foreground/10 pt-8">
            {STATS.map((s) => (
              <div key={s.label} className="hero-stat">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-4xl leading-none text-foreground sm:text-5xl">
                  <span className="hero-stat-value" data-value={s.value}>
                    {s.value}
                  </span>
                  <span className="text-gold">{s.suffix}</span>
                </dd>
                <dd aria-hidden className="mt-3 text-[10px] leading-snug uppercase tracking-[0.15em] text-foreground/50">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Media */}
        <div className="relative min-w-0 lg:col-span-6 lg:pl-6">
          <div className="hero-media relative">
            <div className="hero-frame relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-navy lg:aspect-square">
              {SLIDES.map((slide, i) => (
                <div key={slide.src} className={`hero-slide absolute inset-0 ${i === 0 ? "" : "opacity-0"}`}>
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                    loading="eager"
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : "auto"}
                  />
                </div>
              ))}
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-background/85 via-background/10 to-transparent" />

              {/* Caption + progress */}
              <div className="hero-caption absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-6 p-6 sm:p-8">
                <div className="relative h-7 flex-1">
                  {SLIDES.map((slide, i) => (
                    <p
                      key={slide.caption}
                      className={`hero-caption-text absolute inset-0 font-display text-2xl italic ${i === 0 ? "" : "opacity-0"}`}
                    >
                      {slide.caption}
                    </p>
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-3 text-[11px] tracking-[0.25em] text-foreground/70">
                  <span className="hero-counter text-foreground">01</span>
                  <span className="relative block h-px w-16 bg-foreground/25">
                    <span
                      className="hero-progress absolute inset-0 origin-left bg-gold"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </span>
                  <span>{String(SLIDES.length).padStart(2, "0")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating badge */}
          <div className="hero-badge absolute -left-2 top-10 z-20 hidden max-w-[15rem] rounded-2xl border border-foreground/10 bg-background/70 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:block lg:-left-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-gold">Exposure</p>
            <p className="mt-2 font-display text-xl leading-snug">
              Local, national &amp; international reach for every listing
            </p>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <a
        href="#services"
        aria-label="Scroll to services"
        className="hero-scroll absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-foreground/45 transition-colors hover:text-gold lg:flex"
      >
        Scroll
        <span className="relative block h-10 w-px overflow-hidden bg-foreground/15">
          <span className="hero-scroll-dot absolute left-0 top-0 h-3 w-px bg-gold" />
        </span>
      </a>
    </section>
  );
}
