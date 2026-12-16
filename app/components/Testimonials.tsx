"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, Draggable, ScrambleTextPlugin);

/*
 * PLACEHOLDER CONTENT: replace with real, approved client testimonials before launch.
 * Keep each quote to two to four sentences so it fits the card. `detail` is a short
 * context line such as "Sold in Pleasanton" or "Bought in Danville".
 */
const TESTIMONIALS = [
  {
    quote:
      "Placeholder quote. Replace with a real testimonial from a past seller, ideally about how the marketing plan brought the right buyers to their home.",
    name: "Client Name",
    detail: "Seller · City",
  },
  {
    quote:
      "Placeholder quote. Replace with a real testimonial from a buyer about how the team guided them through the search, the offer and the negotiation.",
    name: "Client Name",
    detail: "Buyer · City",
  },
  {
    quote:
      "Placeholder quote. A short, specific story works best here, such as how quickly a home sold or a moment where the team went above and beyond.",
    name: "Client Name",
    detail: "Seller · City",
  },
  {
    quote:
      "Placeholder quote. Consider a testimonial about communication: the client tablet, weekly updates, or always being reachable by phone and text.",
    name: "Client Name",
    detail: "Buyer & Seller · City",
  },
  {
    quote:
      "Placeholder quote. A quote from an out-of-area or international buyer would support the global-reach story told earlier on the page.",
    name: "Client Name",
    detail: "Buyer · City",
  },
];

// Visual offsets for the top three cards of the stack; deeper cards are hidden behind
const DEPTH = [
  { y: 0, scale: 1, rotation: 0 },
  { y: 20, scale: 0.95, rotation: -2.5 },
  { y: 40, scale: 0.9, rotation: 2.5 },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const api = useRef<{ next: (dir?: number) => void; prev: () => void }>({ next: () => {}, prev: () => {} });
  const [active, setActive] = useState(0);

  useGSAP(
    (_ctx, contextSafe) => {
      const cards = gsap.utils.toArray<HTMLElement>(".ts-card");
      const stack = root.current?.querySelector<HTMLElement>(".ts-stack");
      if (!cards.length || !stack || !contextSafe) return;

      const total = cards.length;
      const order = cards.map((_, i) => i); // order[0] is the card on top
      let duration = 0.7;
      let busy = false;

      const place = (card: HTMLElement, depth: number, dur: number) => {
        const d = DEPTH[Math.min(depth, DEPTH.length - 1)];
        // Scale from the bottom edge so cards behind peek out below the top card
        gsap.set(card, { zIndex: total - depth, transformOrigin: "50% 100%" });
        const isTop = depth === 0;
        card.setAttribute("aria-hidden", String(!isTop));
        card.toggleAttribute("inert", !isTop);
        return gsap.to(card, {
          x: 0,
          y: d.y,
          scale: d.scale,
          rotation: d.rotation,
          autoAlpha: depth < DEPTH.length ? 1 : 0,
          duration: dur,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const syncTop = () => {
        drags.forEach((drag, i) => (i === order[0] ? drag.enable() : drag.disable()));
        setActive(order[0]);
      };

      /* Throw the top card off to one side; it rejoins at the back of the stack */
      const next = contextSafe((dir: number = -1) => {
        if (busy) return;
        busy = true;
        const topIndex = order.shift()!;
        order.push(topIndex);
        const top = cards[topIndex];

        gsap.set(top, { zIndex: total + 1 });
        order.slice(0, -1).forEach((idx, depth) => place(cards[idx], depth, duration));
        syncTop();

        gsap.to(top, {
          x: dir * stack.offsetWidth * 1.15,
          rotation: dir * 18,
          autoAlpha: 0,
          duration: duration * 0.7,
          ease: "power2.in",
          onComplete: () => {
            place(top, total - 1, 0);
            busy = false;
          },
        });
      }) as (dir?: number) => void;

      /* Bring the back card in from the left onto the top of the stack */
      const prev = contextSafe(() => {
        if (busy) return;
        busy = true;
        const backIndex = order.pop()!;
        order.unshift(backIndex);
        const card = cards[backIndex];

        order.slice(1).forEach((idx, i) => place(cards[idx], i + 1, duration));
        gsap.set(card, { zIndex: total + 1 });
        card.setAttribute("aria-hidden", "false");
        card.removeAttribute("inert");
        syncTop();

        gsap.fromTo(
          card,
          { x: -stack.offsetWidth * 1.15, y: 0, scale: 1, rotation: -18, autoAlpha: 0 },
          {
            x: 0,
            rotation: 0,
            autoAlpha: 1,
            duration,
            ease: "power3.out",
            overwrite: "auto",
            onComplete: () => {
              gsap.set(card, { zIndex: total });
              busy = false;
            },
          },
        );
      }) as () => void;

      api.current = { next, prev };

      /* Drag / throw the top card */
      const drags = cards.map(
        (card) =>
          Draggable.create(card, {
            type: "x",
            cursor: "grab",
            activeCursor: "grabbing",
            onDrag() {
              gsap.set(this.target, { rotation: this.x * 0.04 });
            },
            onRelease() {
              if (Math.abs(this.x) > 110) {
                next(Math.sign(this.x));
              } else {
                gsap.to(this.target, { x: 0, rotation: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" });
              }
            },
          })[0],
      );

      order.forEach((idx, depth) => place(cards[idx], depth, 0));
      syncTop();

      /* Entrance (motion allowed only): scramble the heading, deal the cards in */
      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (mctx) => {
          const { reduce } = mctx.conditions as Record<string, boolean>;
          duration = reduce ? 0 : 0.7;
          if (reduce) return;

          const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });

          gsap.utils.toArray<HTMLElement>(".ts-scramble").forEach((el, i) => {
            const text = el.dataset.text ?? el.textContent ?? "";
            tl.to(
              el,
              {
                duration: 1.4,
                scrambleText: { text, chars: "lowerCase", speed: 0.5, revealDelay: 0.25 },
              },
              i * 0.35,
            );
          });
          tl.from(".ts-intro > *", { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.4);

          // Deal from the back of the stack to the top
          const dealOrder = [...order].reverse().map((i) => cards[i]).filter((_, i, arr) => i >= arr.length - DEPTH.length);
          tl.from(
            dealOrder,
            {
              y: 320,
              x: () => gsap.utils.random(-80, 80),
              rotation: () => gsap.utils.random(-25, 25),
              autoAlpha: 0,
              duration: 1,
              ease: "power3.out",
              stagger: 0.18,
            },
            0.2,
          );
        },
      );

      return () => {
        drags.forEach((d) => d.kill());
        mm.revert();
      };
    },
    { scope: root },
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") api.current.next(1);
    if (e.key === "ArrowLeft") api.current.prev();
  };

  return (
    <section id="testimonials" ref={root} className="relative overflow-hidden bg-white text-ink">
      <div className="mx-auto grid max-w-7xl items-center gap-20 px-6 py-28 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-36">
        {/* Intro + controls */}
        <div className="lg:col-span-5">
          <p className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#9a7b45]">
              Client Stories
            </span>
          </p>
          <h2
            aria-label="In their own words"
            className="font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl"
          >
            <span aria-hidden className="ts-scramble block" data-text="In their own">
              In their own
            </span>
            <span aria-hidden className="ts-scramble block italic text-[#9a7b45]" data-text="words">
              words
            </span>
          </h2>

          <div className="ts-intro">
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink/65">
              The best measure of our work is how our clients feel at the closing table and long
              after. Here is what some of them have shared.
            </p>

            <div className="mt-12 flex items-center gap-6">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => api.current.prev()}
                  aria-label="Previous testimonial"
                  className="grid size-14 place-items-center rounded-full border border-ink/15 transition-colors hover:border-ink hover:bg-ink hover:text-cream"
                >
                  <svg aria-hidden viewBox="0 0 16 16" className="size-4 rotate-180">
                    <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => api.current.next(1)}
                  aria-label="Next testimonial"
                  className="grid size-14 place-items-center rounded-full bg-ink text-cream transition-colors hover:bg-[#9a7b45]"
                >
                  <svg aria-hidden viewBox="0 0 16 16" className="size-4">
                    <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
              </div>

              <div>
                <p aria-live="polite" className="font-display text-2xl">
                  {String(active + 1).padStart(2, "0")}
                  <span className="text-ink/30"> / {String(TESTIMONIALS.length).padStart(2, "0")}</span>
                </p>
                <div aria-hidden className="mt-2 flex gap-1.5">
                  {TESTIMONIALS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 rounded-full transition-all duration-500 ${
                        i === active ? "w-6 bg-gold" : "w-1.5 bg-ink/15"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-6 text-[11px] uppercase tracking-[0.25em] text-ink/40">
              Drag the card or use the arrows
            </p>
          </div>
        </div>

        {/* Card stack */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="ts-stack relative h-[450px] outline-none focus-visible:ring-2 focus-visible:ring-gold/60 sm:h-[420px] lg:col-span-6 lg:col-start-7"
        >
          {TESTIMONIALS.map((t, i) => (
            <figure
              key={i}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${TESTIMONIALS.length}`}
              className="ts-card absolute inset-x-0 top-0 flex h-[400px] select-none flex-col rounded-[2rem] bg-cream p-8 shadow-[0_30px_60px_-30px_rgba(11,22,38,0.35)] ring-1 ring-ink/5 sm:h-[360px] sm:p-10"
            >
              <svg aria-hidden viewBox="0 0 48 36" className="h-8 w-11 shrink-0 text-gold">
                <path
                  fill="currentColor"
                  d="M0 36V22.2C0 9.9 6.3 2.5 18.9 0l2.2 4.6C14 6.5 10.4 10.3 10 16h9v20H0Zm27 0V22.2C27 9.9 33.3 2.5 45.9 0l2.1 4.6C41 6.5 37.4 10.3 37 16h9v20H27Z"
                />
              </svg>
              <blockquote className="mt-6 flex-1 font-display text-xl leading-snug sm:text-2xl">
                {t.quote}
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-4 border-t border-ink/10 pt-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink font-display text-lg text-gold">
                  {initials(t.name)}
                </span>
                <span>
                  <span className="block font-medium">{t.name}</span>
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-ink/45">{t.detail}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
