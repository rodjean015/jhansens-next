"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

/* Line icons drawn with DrawSVG: every shape uses a stroke, never a fill. */
const iconProps = {
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "svc-icon size-10 text-gold",
  "aria-hidden": true,
};

const SERVICES: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "Responsive",
    body: "Always available by phone, text or email, so you're never left waiting for an answer.",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="7" width="26" height="18" rx="2" />
        <path d="M3.5 8.5 16 17.5l12.5-9" />
      </svg>
    ),
  },
  {
    title: "Syndication",
    body: "Your property marketed locally, nationally and internationally across leading portals.",
    icon: (
      <svg {...iconProps}>
        <circle cx="16" cy="16" r="13" />
        <ellipse cx="16" cy="16" rx="5.5" ry="13" />
        <path d="M3 16h26M5.2 9h21.6M5.2 23h21.6" />
      </svg>
    ),
  },
  {
    title: "Virtual Tour",
    body: "A high-quality virtual tour that lets buyers walk through your home from anywhere.",
    icon: (
      <svg {...iconProps}>
        <path d="M16 3 28 9.5v13L16 29 4 22.5v-13Z" />
        <path d="M4 9.5 16 16l12-6.5M16 16v13" />
      </svg>
    ),
  },
  {
    title: "Photography",
    body: "Beautiful, high-end photography at the heart of every marketing plan we create.",
    icon: (
      <svg {...iconProps}>
        <path d="M4 10h5l2.2-3.5h9.6L23 10h5v15H4Z" />
        <circle cx="16" cy="17.5" r="5" />
      </svg>
    ),
  },
];

const FEATURES = [
  {
    src: "/images/pic6.png",
    alt: "Hansen Partners agent standing outside the brokerage office",
    title: "Over 33 Years of Real Estate Success",
    body: "We give every client a level of service they won't find anywhere else, often delivering what they need before they know they need it. In real estate almost everything can be negotiated. With Hansen Partners, the experience is not.",
  },
  {
    src: "/images/pic7.png",
    alt: "Agent presenting a custom marketing strategy to clients in a meeting room",
    title: "A Custom Marketing Strategy",
    body: "We combine your home's Comparative Market Analysis with local market research to build a plan around your selling goals, using online, print and other tools aimed at the best-qualified pool of buyers.",
  },
  {
    src: "/images/pic8.png",
    alt: "Client reviewing listing updates on a tablet",
    title: "The Client Communication Tablet",
    body: "Review and sign documents from anywhere, follow every marketing activity in real time and reach us instantly by video message. Transparency guides the whole process, because who you work with does matter.",
  },
];

const STATEMENT =
  "The Bay Area remains one of the world's most sought-after places to live. When it's time to sell, your home deserves to be seen locally, nationally and internationally.";

export default function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* 1. Heading: masked characters rising in sequence */
        SplitText.create(".svc-heading", {
          type: "lines,words,chars",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 115,
              rotate: 6,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.018,
              scrollTrigger: { trigger: ".svc-heading", start: "top 85%", once: true },
            }),
        });

        gsap
          .timeline({ scrollTrigger: { trigger: ".svc-header", start: "top 80%", once: true } })
          .from(".svc-eyebrow-line", { scaleX: 0, transformOrigin: "left center", duration: 0.8, ease: "power3.inOut" })
          .from(".svc-eyebrow-text", { autoAlpha: 0, x: -10, duration: 0.6 }, "<0.3")
          .from(".svc-intro", { autoAlpha: 0, y: 30, duration: 1, ease: "power3.out" }, "<0.2");

        /* 2. Service cards: 3D tilt-up, gold rule grows, icon strokes draw */
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: ".svc-grid", start: "top 80%", once: true },
          })
          .from(".svc-card", {
            y: 80,
            rotateX: -25,
            autoAlpha: 0,
            transformPerspective: 900,
            transformOrigin: "50% 100%",
            duration: 1.1,
            stagger: 0.12,
          })
          .from(".svc-rule", { scaleX: 0, transformOrigin: "left center", duration: 0.9, stagger: 0.12 }, 0.3)
          .from(
            ".svc-icon *",
            { drawSVG: "0%", duration: 1.4, ease: "power2.inOut", stagger: 0.06 },
            0.35,
          )
          .from(".svc-num", { autoAlpha: 0, y: 10, stagger: 0.12, duration: 0.6 }, 0.5);

        /* 3. Statement: words fill in as the reader scrolls */
        SplitText.create(".svc-statement", {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              { opacity: 0.12 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: {
                  trigger: ".svc-statement",
                  start: "top 85%",
                  end: "bottom 55%",
                  scrub: true,
                },
              },
            ),
        });
      });

      /* 4a. Desktop: pinned horizontal scroll through the feature panels */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const track = root.current?.querySelector<HTMLElement>(".svc-track");
        if (!track) return;
        const distance = () => track.scrollWidth - window.innerWidth;

        const scroller = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".svc-pin",
            pin: true,
            scrub: 1,
            start: "top top",
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
          },
        });

        gsap.fromTo(
          ".svc-progress",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".svc-pin",
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>(".svc-feature").forEach((panel) => {
          const img = panel.querySelector(".svc-panel-img");
          const copy = panel.querySelectorAll(".svc-panel-copy > *");
          const trigger = { trigger: panel, containerAnimation: scroller };

          // Frame floats vertically against the horizontal movement (parallax depth)
          // without cropping the text baked into these photos.
          gsap.fromTo(
            panel.querySelector(".svc-panel-frame"),
            { yPercent: 8 },
            {
              yPercent: -8,
              ease: "none",
              scrollTrigger: { ...trigger, start: "left right", end: "right left", scrub: true },
            },
          );
          // Image settles from a gentle zoom as the panel arrives
          gsap.fromTo(
            img,
            { scale: 1.04 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: { ...trigger, start: "left right", end: "left 30%", scrub: true },
            },
          );
          // Frame opens up as the panel arrives
          gsap.fromTo(
            panel.querySelector(".svc-panel-frame"),
            { clipPath: "inset(12% 12% 12% 12% round 1.5rem)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 1.5rem)",
              ease: "none",
              scrollTrigger: { ...trigger, start: "left 95%", end: "left 35%", scrub: true },
            },
          );
          // Copy slides in from the right
          gsap.from(copy, {
            x: 80,
            autoAlpha: 0,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { ...trigger, start: "left 70%", end: "left 25%", scrub: true },
          });
        });
      });

      /* 4b. Mobile / tablet: stacked panels fade up one by one */
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".svc-panel").forEach((panel) => {
          gsap.from(panel.children, {
            y: 50,
            autoAlpha: 0,
            duration: 1,
            ease: "power3.out",
            stagger: 0.15,
            scrollTrigger: { trigger: panel, start: "top 80%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="services" ref={root} className="relative">
      {/* ---------- Light block: intro, services, statement ---------- */}
      <div className="bg-cream text-ink">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-36">
          <div className="svc-header grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-6 flex items-center gap-4">
                <span className="svc-eyebrow-line h-px w-12 bg-gold" />
                <span className="svc-eyebrow-text text-[11px] font-semibold uppercase tracking-[0.4em] text-[#9a7b45]">
                  Our Services
                </span>
              </p>
              <h2 className="svc-heading font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
                A Comprehensive Marketing Plan
              </h2>
            </div>
            <p className="svc-intro text-[15px] leading-relaxed text-ink/65 lg:col-span-5 lg:pb-3">
              Our commitment goes beyond the transaction. We craft the story behind every property,
              combining innovative digital strategy, traditional channels and cutting-edge technology
              to connect your home with the right buyers.
            </p>
          </div>

          <ul className="svc-grid mt-20 grid gap-6 sm:grid-cols-2 lg:mt-28 lg:grid-cols-4">
            {SERVICES.map((s, i) => (
              <li
                key={s.title}
                className="svc-card group relative flex flex-col rounded-3xl bg-white/60 p-8 ring-1 ring-ink/5 transition-[background-color,box-shadow] duration-500 hover:bg-white hover:shadow-[0_30px_60px_-30px_rgba(11,22,38,0.35)]"
              >
                <span className="svc-rule absolute inset-x-8 top-0 h-px bg-gold" />
                <div className="flex items-start justify-between">
                  {s.icon}
                  <span className="svc-num font-display text-lg text-ink/35">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-12 font-display text-3xl">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/60">{s.body}</p>
              </li>
            ))}
          </ul>

          <p className="svc-statement mx-auto mt-28 max-w-5xl text-center font-display text-3xl leading-snug sm:text-4xl lg:mt-40 lg:text-5xl lg:leading-[1.2]">
            {STATEMENT}
          </p>
        </div>
      </div>

      {/* ---------- Dark block: feature panels (horizontal on desktop) ---------- */}
      <div className="bg-background text-foreground">
        <div className="svc-pin relative overflow-hidden lg:motion-safe:h-svh">
          <div className="svc-track flex flex-col gap-24 px-6 py-24 lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-[8vw] lg:motion-safe:px-[8vw] lg:motion-safe:py-0 lg:motion-reduce:mx-auto lg:motion-reduce:max-w-7xl lg:motion-reduce:px-10">
            {/* Intro panel */}
            <div className="svc-panel shrink-0 lg:motion-safe:w-[32vw]">
              <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.4em] text-gold">
                Why Hansen Partners
              </p>
              <h3 className="font-display text-5xl leading-[1.05] xl:text-6xl">
                An experience <span className="italic text-gold">like no other</span>
              </h3>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-foreground/60">
                Successfully marketing a home in today&apos;s market takes experience and
                flexibility. We bring both.
              </p>
              <p className="mt-10 hidden items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-foreground/45 lg:motion-safe:flex">
                Keep scrolling
                <svg aria-hidden viewBox="0 0 24 8" className="h-2 w-6">
                  <path d="M0 4h22M18 1l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </p>
            </div>

            {FEATURES.map((f, i) => (
              <article
                key={f.title}
                className="svc-panel svc-feature grid shrink-0 items-center gap-10 md:grid-cols-2 lg:motion-safe:w-[72vw] lg:motion-safe:gap-16"
              >
                <div className="svc-panel-frame relative aspect-square overflow-hidden rounded-3xl bg-navy lg:motion-safe:w-[min(100%,68svh)] lg:motion-safe:justify-self-end">
                  <Image
                    src={f.src}
                    alt={f.alt}
                    fill
                    sizes="(min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw"
                    className="svc-panel-img object-cover"
                  />
                </div>
                <div className="svc-panel-copy">
                  <p className="font-display text-lg text-gold">
                    {String(i + 1).padStart(2, "0")}
                    <span className="text-foreground/30"> / {String(FEATURES.length).padStart(2, "0")}</span>
                  </p>
                  <h3 className="mt-4 font-display text-4xl leading-tight xl:text-5xl">{f.title}</h3>
                  <span className="mt-6 block h-px w-16 bg-gold/60" />
                  <p className="mt-6 max-w-md text-[15px] leading-relaxed text-foreground/65">{f.body}</p>
                </div>
              </article>
            ))}
          </div>

          {/* Scroll progress (desktop pinned mode only) */}
          <div className="pointer-events-none absolute inset-x-[8vw] bottom-10 hidden h-px bg-foreground/10 lg:motion-safe:block">
            <div className="svc-progress h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
