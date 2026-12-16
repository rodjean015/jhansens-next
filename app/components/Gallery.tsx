"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

/*
 * Lifestyle imagery from the original site. Swap in real listing photography here when
 * available: `aspect` is the photo's natural width / height, used to size the lightbox.
 */
const PHOTOS = [
  { src: "/images/bg3.png", alt: "Modern white estate with glass walls beside a lit pool at dusk", caption: "Modern glass-walled estate", tag: "Exterior", aspect: 2 },
  { src: "/images/pic3.png", alt: "Bright living room with a blue sofa and full bookshelves", caption: "Bright, curated living room", tag: "Interior", aspect: 1 },
  { src: "/images/bg2.png", alt: "Resort-style courtyard with a glowing blue pool and open lounge", caption: "Resort-style evening courtyard", tag: "Exterior", aspect: 2 },
  { src: "/images/pic5.png", alt: "Styled dresser with abstract floral art and a ceramic vase", caption: "Thoughtful decor details", tag: "Styling", aspect: 1 },
  { src: "/images/bg1.png", alt: "Stone villa with timber balcony, poolside loungers and tropical garden", caption: "Stone & timber poolside retreat", tag: "Exterior", aspect: 2 },
  { src: "/images/pic4.png", alt: "Minimal bedside table with a plant and an alarm clock", caption: "Calm, minimal bedroom styling", tag: "Styling", aspect: 1 },
];

/* Zoom-through collage: index into PHOTOS + start position (mobile → desktop) */
const SCENE = [
  { photo: 0, center: true, pos: "left-[8%] top-[26%] h-[48%] w-[84%] lg:left-[30%] lg:top-[18%] lg:h-[64%] lg:w-[40%]" },
  { photo: 1, pos: "left-[4%] top-[4%] h-[19%] w-[44%] lg:left-[4%] lg:top-[8%] lg:h-[40%] lg:w-[22%]" },
  { photo: 4, pos: "left-[4%] top-[77%] h-[19%] w-[52%] lg:left-[4%] lg:top-[54%] lg:h-[38%] lg:w-[22%]" },
  { photo: 3, pos: "left-[52%] top-[4%] h-[19%] w-[44%] lg:left-[74%] lg:top-[8%] lg:h-[46%] lg:w-[22%]" },
  { photo: 2, pos: "left-[60%] top-[77%] h-[19%] w-[36%] lg:left-[74%] lg:top-[60%] lg:h-[32%] lg:w-[22%]" },
];

// Masonry rhythm: these grid positions use a taller 4:5 crop so the columns balance
const TALL = [1, 2, 5];

type Pending = { type: "open" | "close" | "swap"; state?: Flip.FlipState; index: number } | null;

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  const pending = useRef<Pending>(null);
  const lastIndex = useRef(0);
  const speed = useRef(1);
  const [lightbox, setLightbox] = useState<number | null>(null);

  /* ---------- Scroll animations ---------- */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { reduce } = ctx.conditions as Record<string, boolean>;
          speed.current = reduce ? 0 : 1;
          if (reduce) return;

          /* 1. Zoom-through: outer tiles scatter, centre tile grows to full bleed */
          const scene = root.current?.querySelector<HTMLElement>(".gl-scene");
          const outer = gsap.utils.toArray<HTMLElement>(".gl-tile:not(.gl-center)");
          if (scene) {
            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: scene,
                pin: true,
                start: "top top",
                end: "+=160%",
                scrub: 1,
                invalidateOnRefresh: true,
              },
            });
            outer.forEach((tile) => {
              // push each tile away from the centre of the scene
              const away = (axis: "x" | "y") => () => {
                const s = scene.getBoundingClientRect();
                const r = tile.getBoundingClientRect();
                const delta = axis === "x" ? r.left + r.width / 2 - (s.left + s.width / 2) : r.top + r.height / 2 - (s.top + s.height / 2);
                return delta * 1.4;
              };
              tl.to(tile, { x: away("x"), y: away("y"), scale: 1.25, autoAlpha: 0, duration: 1 }, 0);
            });
            tl.to(".gl-center", { left: 0, top: 0, width: "100%", height: "100%", borderRadius: 0, duration: 1 }, 0)
              .fromTo(".gl-center img", { scale: 1.15 }, { scale: 1, duration: 1 }, 0)
              .to(".gl-scene-shade", { opacity: 1, duration: 0.4 }, 0.6)
              .from(".gl-scene-copy > *", { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.35 }, 0.7)
              .to({}, { duration: 0.25 });
          }

          /* 2. Grid: iris reveal as tiles enter */
          gsap.set(".gl-item", { clipPath: "circle(0% at 50% 50%)" });
          ScrollTrigger.batch(".gl-item", {
            start: "top 88%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                clipPath: "circle(75% at 50% 50%)",
                duration: 1.3,
                ease: "power3.inOut",
                stagger: 0.12,
                clearProps: "clipPath",
              });
              gsap.from(
                batch.map((el) => el.querySelector("img")),
                { scale: 1.4, duration: 1.6, ease: "power3.out", stagger: 0.12 },
              );
            },
          });
          gsap.from(".gl-grid-head > *", {
            y: 24,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: { trigger: ".gl-grid-head", start: "top 85%", once: true },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  /* ---------- Lightbox transitions (run after React has rendered the change) ---------- */
  useGSAP(
    () => {
      const job = pending.current;
      if (!job) return;
      pending.current = null;
      const dur = speed.current;

      if (job.type === "open" && job.state) {
        gsap.fromTo(".gl-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.5 * dur });
        Flip.from(job.state, { targets: ".gl-frame", duration: 0.75 * dur, ease: "power3.inOut" });
        // opacity (not autoAlpha) so the close button stays focusable while it fades in
        gsap.fromTo(".gl-lb-ui", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 * dur, delay: 0.45 * dur });
        root.current?.querySelector<HTMLButtonElement>(".gl-close")?.focus();
      }
      if (job.type === "swap") {
        gsap.fromTo(".gl-frame img", { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.6 * dur, ease: "power2.out" });
      }
      if (job.type === "close" && job.state) {
        const tile = root.current?.querySelector<HTMLElement>(`.gl-item[data-index='${job.index}'] .gl-item-frame`);
        Flip.from(job.state, { targets: tile, duration: 0.7 * dur, ease: "power3.inOut", zIndex: 60 });
        root.current?.querySelector<HTMLButtonElement>(`.gl-item[data-index='${job.index}']`)?.focus();
      }
    },
    { dependencies: [lightbox], scope: root },
  );

  const open = (i: number) => {
    const frame = root.current?.querySelector(`.gl-item[data-index='${i}'] .gl-item-frame`);
    if (!frame) return;
    lastIndex.current = i;
    pending.current = { type: "open", state: Flip.getState(frame), index: i };
    setLightbox(i);
  };

  const close = () => {
    const frame = root.current?.querySelector(".gl-frame");
    if (!frame) return;
    pending.current = { type: "close", state: Flip.getState(frame), index: lastIndex.current };
    setLightbox(null);
  };

  const step = (dir: number) => {
    const i = (lastIndex.current + dir + PHOTOS.length) % PHOTOS.length;
    lastIndex.current = i;
    pending.current = { type: "swap", index: i };
    setLightbox(i);
  };

  /* Keyboard + scroll lock while the lightbox is open */
  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("overflow-hidden"); // lock page scroll
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("overflow-hidden");
    };
  }, [lightbox]);

  const current = lightbox !== null ? PHOTOS[lightbox] : null;

  return (
    <section id="gallery" ref={root} className="relative bg-background text-foreground">
      {/* ---------- Intro ---------- */}
      <div className="mx-auto max-w-7xl px-6 pb-14 pt-28 lg:px-10 lg:pt-36">
        <p className="mb-6 flex items-center gap-4">
          <span className="h-px w-12 bg-gold" />
          <span className="text-[11px] font-medium uppercase tracking-[0.4em] text-gold">Gallery</span>
        </p>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 className="font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            Living, <span className="italic text-gold">beautifully</span>
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-foreground/60">
            A glimpse of the architecture, interiors and details that define luxury living in the Tri
            Valley. Keep scrolling to step inside.
          </p>
        </div>
      </div>

      {/* ---------- Zoom-through scene (pinned) ---------- */}
      <div className="gl-scene relative h-svh overflow-hidden">
        {SCENE.map((s) => {
          const p = PHOTOS[s.photo];
          return (
            <div
              key={s.photo}
              className={`gl-tile absolute overflow-hidden rounded-3xl bg-navy ${s.pos} ${s.center ? "gl-center z-10" : ""}`}
            >
              <Image src={p.src} alt={s.center ? p.alt : ""} fill sizes={s.center ? "100vw" : "25vw"} className="object-cover" />
              {s.center && (
                <>
                  <div className="gl-scene-shade absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-background/10 opacity-0" />
                  <div className="gl-scene-copy absolute inset-x-0 bottom-0 p-8 sm:p-14 lg:p-20">
                    <p className="text-[11px] font-medium uppercase tracking-[0.4em] text-gold">Step inside</p>
                    <p className="mt-4 max-w-3xl font-display text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">
                      Spaces that feel like <span className="italic text-gold">home</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* ---------- Grid with lightbox ---------- */}
      <div className="bg-cream text-ink">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <div className="gl-grid-head mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h3 className="font-display text-4xl sm:text-5xl">Explore the details</h3>
            <p className="text-[11px] uppercase tracking-[0.25em] text-ink/45">Select an image to enlarge</p>
          </div>

          <ul className="columns-2 gap-4 sm:gap-6 lg:columns-3">
            {PHOTOS.map((p, i) => (
              <li key={p.src} className="mb-4 break-inside-avoid sm:mb-6">
                <button
                  type="button"
                  data-index={i}
                  onClick={() => open(i)}
                  aria-label={`Enlarge: ${p.caption}`}
                  className="gl-item group relative block w-full rounded-3xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                >
                  <div
                    data-flip-id={`gl-${i}`}
                    className={`gl-item-frame relative overflow-hidden rounded-3xl bg-navy ${TALL.includes(i) ? "aspect-[4/5]" : "aspect-square"}`}
                  >
                    <Image
                      src={p.src}
                      alt={p.alt}
                      fill
                      sizes="(min-width: 1024px) 30vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 translate-y-3 p-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                      <p className="text-[10px] uppercase tracking-[0.3em] text-gold">{p.tag}</p>
                      <p className="mt-1 font-display text-xl text-cream">{p.caption}</p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---------- Lightbox ---------- */}
      {current && lightbox !== null && (
        <div role="dialog" aria-modal="true" aria-label={current.caption} className="fixed inset-0 z-50 grid place-items-center p-4 sm:p-10">
          <div className="gl-backdrop absolute inset-0 bg-background/92 backdrop-blur-sm" onClick={close} />

          <figure className="relative flex w-full flex-col items-center">
            <div
              data-flip-id={`gl-${lightbox}`}
              className="gl-frame relative overflow-hidden rounded-3xl bg-navy shadow-2xl shadow-black/60"
              style={{
                aspectRatio: current.aspect,
                width: `min(100%, 1200px, calc(78svh * ${current.aspect}))`,
              }}
            >
              <Image key={current.src} src={current.src} alt={current.alt} fill sizes="90vw" className="object-cover" />
            </div>
            <figcaption className="gl-lb-ui mt-6 flex w-full max-w-[1200px] items-center justify-between gap-6 text-foreground">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-gold">{current.tag}</p>
                <p className="mt-1 font-display text-2xl">{current.caption}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="mr-2 whitespace-nowrap text-[11px] tracking-[0.25em] text-foreground/50">
                  {String(lightbox + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}
                </span>
                <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="grid size-11 place-items-center rounded-full border border-foreground/20 transition-colors hover:border-gold hover:text-gold">
                  <svg aria-hidden viewBox="0 0 16 16" className="size-4 rotate-180"><path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next image" className="grid size-11 place-items-center rounded-full border border-foreground/20 transition-colors hover:border-gold hover:text-gold">
                  <svg aria-hidden viewBox="0 0 16 16" className="size-4"><path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                </button>
              </div>
            </figcaption>
          </figure>

          <button
            type="button"
            onClick={close}
            aria-label="Close gallery"
            className="gl-close gl-lb-ui absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-foreground/10 text-foreground backdrop-blur transition-colors hover:bg-gold hover:text-background sm:right-8 sm:top-8"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4"><path d="M3 3l10 10M13 3 3 13" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </button>
        </div>
      )}
    </section>
  );
}
