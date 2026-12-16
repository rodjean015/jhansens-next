"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, Flip);

type Category = "Selling" | "Buying" | "Process";
const FILTERS: ("All" | Category)[] = ["All", "Selling", "Buying", "Process"];

/* Answers are drawn from what the original site already states. Review before launch. */
const FAQS: { q: string; a: string; cat: Category }[] = [
  {
    cat: "Selling",
    q: "What's included in your marketing plan?",
    a: "Every plan combines high-end professional photography, a high-quality virtual tour, print and online marketing, and syndication of your listing locally through Nextdoor, nationally on Realtor.com, Trulia and Zillow, and internationally through our luxury network.",
  },
  {
    cat: "Selling",
    q: "How do you decide on the right listing price?",
    a: "We combine the data from your home's Comparative Market Analysis with local market research, then build a pricing and marketing strategy designed around your selling goals.",
  },
  {
    cat: "Selling",
    q: "Should I stage my home before it goes on the market?",
    a: "We provide decor guidance tailored to your home. Simple steps make a big difference: unclutter and organize, neatly arrange drawers and cabinets, keep pets off the premises during showings, and play soft music.",
  },
  {
    cat: "Process",
    q: "How will I stay informed while my home is listed?",
    a: "Through the Hansen Partners client communication tablet you can review and sign documents from anywhere, follow every marketing activity in real time, meet with us face to face online each week, and send us a quick note or video message at any time.",
  },
  {
    cat: "Selling",
    q: "Can you reach buyers outside the Bay Area?",
    a: "Yes. Our brokerage is a founding member of Luxury Portfolio International®, the luxury division of Leading Real Estate Companies of the World®, so luxury listings reach buyers and investors in over 50 countries.",
  },
  {
    cat: "Buying",
    q: "Do you also work with buyers?",
    a: "Absolutely. With decades of experience in luxury Tri Valley real estate, we guide buyers through every step of the home buying journey, from the search to the offer and the closing.",
  },
  {
    cat: "Process",
    q: "Which areas do you serve?",
    a: "Our office is at 4733 Chabot Drive in Pleasanton, and we specialize in luxury homes across the Tri Valley and the greater East Bay.",
  },
  {
    cat: "Process",
    q: "How do I get started?",
    a: "Call us at (925) 553-6707, email luxuryhomesinwc@icloud.com, or send a message using the form below. We'll reach out personally to talk through your plans.",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function FAQ() {
  const root = useRef<HTMLElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const prevListHeight = useRef(0);
  const openRef = useRef<number | null>(0);
  const speed = useRef(1); // 0 when the visitor prefers reduced motion
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<number | null>(0);

  const q = <T extends Element>(sel: string) => root.current?.querySelector<T>(sel) ?? null;

  /* ---------- Setup + scroll entrance ---------- */
  const { contextSafe } = useGSAP(
    () => {
      // First question starts open
      gsap.set(".faq-panel[data-index='0']", { height: "auto" });
      gsap.set(".faq-item[data-index='0'] .faq-icon-v", { scaleY: 0 });
      gsap.set(".faq-item[data-index='0'] .faq-icon", { rotation: 180 });
      gsap.set(".faq-odo-1", { yPercent: -10 }); // odometer starts at "01"

      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { reduce } = ctx.conditions as Record<string, boolean>;
          speed.current = reduce ? 0 : 1;
          if (reduce) return;

          // Heading tightens from wide letter-spacing as it scrolls in
          gsap.fromTo(
            ".faq-heading",
            { letterSpacing: "0.25em", opacity: 0.2 },
            {
              letterSpacing: "-0.01em",
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: ".faq-heading", start: "top 95%", end: "top 55%", scrub: true },
            },
          );
          gsap.from(".faq-side > *:not(.faq-heading)", {
            y: 24,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: { trigger: ".faq-side", start: "top 80%", once: true },
          });

          // Questions arrive in batches; each divider draws across first
          gsap.set(".faq-item", { autoAlpha: 0, y: 40 });
          gsap.set(".faq-rule", { scaleX: 0, transformOrigin: "left center" });
          ScrollTrigger.batch(".faq-item", {
            start: "top 90%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 });
              gsap.to(
                batch.map((el) => el.querySelector(".faq-rule")),
                { scaleX: 1, duration: 1, ease: "power3.inOut", stagger: 0.08 },
              );
            },
          });
        },
      );
      return () => mm.revert();
    },
    { scope: root },
  );

  /* ---------- Filter change: animate the re-flowed list with Flip ---------- */
  useGSAP(
    () => {
      const state = flipState.current;
      const list = q<HTMLElement>(".faq-list");
      if (!state || !list) return;
      flipState.current = null;

      const dur = 0.6 * speed.current;
      gsap.fromTo(list, { height: prevListHeight.current }, {
        height: list.offsetHeight,
        duration: dur,
        ease: "power3.inOut",
        clearProps: "height",
      });
      Flip.from(state, {
        targets: ".faq-item",
        duration: dur,
        ease: "power3.inOut",
        absolute: true,
        onEnter: (els) =>
          gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: dur, delay: dur * 0.3, ease: "power3.out" }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, y: -20, duration: dur * 0.35, ease: "power2.in" }),
        onComplete: () => {
          // entering items may still carry the entrance styles; make sure every rule is drawn
          gsap.set(".faq-item:not(.hidden) .faq-rule", { scaleX: 1 });
          ScrollTrigger.refresh();
        },
      });
    },
    { dependencies: [filter], scope: root },
  );

  /* ---------- Odometer for the open question number ---------- */
  const rollTo = (n: number) => {
    const [tens, ones] = pad(n).split("").map(Number);
    gsap.to(".faq-odo-0", { yPercent: -10 * tens, duration: 0.8 * speed.current, ease: "power3.inOut" });
    gsap.to(".faq-odo-1", { yPercent: -10 * ones, duration: 0.9 * speed.current, ease: "power3.inOut" });
  };

  /* ---------- Accordion ---------- */
  const animatePanel = (i: number, opening: boolean) => {
    const panel = q<HTMLElement>(`.faq-panel[data-index='${i}']`);
    const iconV = q<HTMLElement>(`.faq-item[data-index='${i}'] .faq-icon-v`);
    const icon = q<HTMLElement>(`.faq-item[data-index='${i}'] .faq-icon`);
    if (!panel) return;
    const dur = speed.current;

    if (opening) {
      gsap.fromTo(panel, { height: 0 }, { height: "auto", duration: 0.6 * dur, ease: "power3.inOut", onComplete: () => ScrollTrigger.refresh() });
      gsap.fromTo(panel.firstElementChild, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 * dur, delay: 0.15 * dur, ease: "power3.out" });
      gsap.to(iconV, { scaleY: 0, duration: 0.4 * dur, ease: "power2.inOut" });
      gsap.to(icon, { rotation: 180, duration: 0.5 * dur, ease: "power2.inOut" });
    } else {
      gsap.to(panel, { height: 0, duration: 0.5 * dur, ease: "power3.inOut", onComplete: () => ScrollTrigger.refresh() });
      gsap.to(iconV, { scaleY: 1, duration: 0.4 * dur, ease: "power2.inOut" });
      gsap.to(icon, { rotation: 0, duration: 0.5 * dur, ease: "power2.inOut" });
    }
  };

  // Runs in the click handler, wrapped so its tweens belong to the component's GSAP context
  const toggle = (i: number) =>
    contextSafe(() => {
      const current = openRef.current;
      if (current !== null) animatePanel(current, false);
      const next = current === i ? null : i;
      if (next !== null) {
        animatePanel(next, true);
        rollTo(next + 1);
      }
      openRef.current = next;
      setOpen(next);
    })();

  const changeFilter = (f: (typeof FILTERS)[number]) => {
    if (f === filter) return;
    flipState.current = Flip.getState(".faq-item");
    prevListHeight.current = q<HTMLElement>(".faq-list")?.offsetHeight ?? 0;
    setFilter(f);
  };

  return (
    <section id="faq" ref={root} className="relative overflow-hidden bg-background text-foreground">
      <div aria-hidden className="pointer-events-none absolute -right-40 top-20 size-[36rem] rounded-full bg-navy/40 blur-[140px]" />

      <div className="relative mx-auto grid max-w-7xl gap-16 px-6 py-28 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-36">
        {/* Sticky intro column */}
        <div className="faq-side lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
          <p className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-medium uppercase tracking-[0.4em] text-gold">FAQ</span>
          </p>
          <h2 className="faq-heading whitespace-nowrap font-display text-5xl font-medium leading-[1.05] sm:text-6xl">
            Good questions
          </h2>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-foreground/60">
            Answers to what clients ask us most. Don&apos;t see yours? We&apos;re always a call, text or
            email away.
          </p>

          {/* Odometer */}
          <div aria-hidden className="mt-12 hidden items-end gap-4 lg:flex">
            <div className="flex font-display text-[9rem] leading-none text-gold lining-nums tabular-nums">
              {[0, 1].map((col) => (
                <span key={col} className="relative block h-[1.1em] overflow-hidden">
                  <span className={`faq-odo-${col} flex flex-col`}>
                    {Array.from({ length: 10 }, (_, d) => (
                      <span key={d} className="block h-[1.1em] pt-[0.05em]">
                        {d}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </div>
            <span className="mb-5 text-[11px] uppercase tracking-[0.3em] text-foreground/40">
              of {pad(FAQS.length)}
            </span>
          </div>

          <a
            href="#contact"
            className="mt-10 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold transition-colors hover:text-foreground"
          >
            Ask us anything
            <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
              <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </div>

        {/* Filters + accordion */}
        <div className="lg:col-span-7 lg:col-start-6">
          <div role="group" aria-label="Filter questions" className="mb-10 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => changeFilter(f)}
                className={`rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${
                  filter === f
                    ? "bg-gold text-background"
                    : "border border-foreground/15 text-foreground/70 hover:border-gold hover:text-gold"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <ul className="faq-list relative border-b border-foreground/15">
            {FAQS.map((item, i) => {
              const visible = filter === "All" || item.cat === filter;
              const isOpen = open === i;
              return (
                <li key={item.q} data-index={i} className={`faq-item relative ${visible ? "" : "hidden"}`}>
                  <span className="faq-rule absolute inset-x-0 top-0 h-px bg-foreground/15" />
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => toggle(i)}
                      className="group flex w-full items-center gap-6 py-7 text-left"
                    >
                      <span className="w-8 shrink-0 font-display text-lg text-gold/70">{pad(i + 1)}</span>
                      <span className="flex-1 font-display text-2xl leading-snug transition-colors group-hover:text-gold sm:text-[1.7rem]">
                        {item.q}
                      </span>
                      <span className="faq-icon relative grid size-11 shrink-0 place-items-center rounded-full border border-foreground/15 transition-colors group-hover:border-gold">
                        <span className="absolute h-px w-4 bg-current" />
                        <span className="faq-icon-v absolute h-4 w-px bg-current" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-a-${i}`}
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                    data-index={i}
                    className="faq-panel h-0 overflow-hidden"
                  >
                    <p className="max-w-2xl pb-8 pl-14 pr-2 text-[15px] max-sm:pl-0 sm:pr-14 leading-relaxed text-foreground/65">
                      {item.a}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
