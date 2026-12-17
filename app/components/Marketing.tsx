"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

const TIERS = [
  {
    title: "Local Exposure",
    body: "Through our partnership with Nextdoor, the private neighborhood network used in over 80% of U.S. neighborhoods and virtually every Bay Area community, your home automatically appears to the neighbors who know the area best.",
    outlets: ["Nextdoor"],
  },
  {
    title: "National Exposure",
    body: "Strategic positioning and enhanced listings on the country's largest real estate portals drive more buyers to your home, and every inquiry comes directly to us.",
    outlets: ["Realtor.com", "Trulia", "Zillow"],
  },
  {
    title: "International Exposure",
    body: "Luxury listings are promoted on prominent international portals, putting your property in front of millions of potential buyers and investors worldwide.",
    outlets: ["Wall Street Journal", "LuxuryPortfolio.com", "Juwai", "Country Life UK"],
  },
];

/* Live readout shown beside the rings while the diagram is pinned (facts from the tiers above) */
const READOUT = [
  { value: 80, unit: "%+", caption: "of U.S. neighborhoods use Nextdoor" },
  { value: 3, unit: "", caption: "leading national portals" },
  { value: 70, unit: "M+", caption: "potential buyers & investors worldwide" },
];

const RINGS = [
  { r: 95, label: "Local", speed: 40 },
  { r: 175, label: "National", speed: 70 },
  { r: 255, label: "International", speed: 110 },
];

const STAGING = [
  "Unclutter and organize your home",
  "Neatly arrange drawers and cabinets",
  "Keep pets outdoors or off the premises",
  "Play soft music during showings",
];

const PARTNERS = [
  "Leading Real Estate Companies of the World®",
  "Luxury Portfolio International®",
  "Who's Who in Luxury Real Estate",
  "The Wall Street Journal",
  "LuxuryRealEstate.com",
  "UniqueHomes.com",
  "Juwai",
  "Country Life UK",
];

const NETWORK_STATS = [
  { value: 500, suffix: "+", label: "Member firms worldwide" },
  { value: 50, suffix: "+", label: "Countries reached" },
  { value: 70, suffix: "M+", label: "Potential buyers & investors" },
];

export default function Marketing() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      /* Ambient motion shared by every layout: orbiting dots and the centre beacon */
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<SVGGElement>(".mk-orbit").forEach((orbit, i) => {
          gsap.to(orbit, {
            rotation: i % 2 ? -360 : 360,
            svgOrigin: "300 300",
            duration: RINGS[i].speed,
            ease: "none",
            repeat: -1,
          });
        });
        gsap.fromTo(
          ".mk-pulse",
          { scale: 1, opacity: 0.5 },
          { scale: 2.6, opacity: 0, svgOrigin: "300 300", duration: 2.4, ease: "power2.out", repeat: -1 },
        );

        /* 1. Headline lines slide in from opposite sides, tied to scroll */
        gsap.utils.toArray<HTMLElement>(".mk-title-line").forEach((line, i) => {
          gsap.fromTo(
            line,
            { xPercent: i % 2 ? 18 : -18, opacity: 0.15 },
            {
              xPercent: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: ".mk-title", start: "top 95%", end: "top 45%", scrub: true },
            },
          );
        });

        /* 3. Staging collage: images travel at different speeds for depth */
        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          const speed = Number(el.dataset.speed);
          gsap.fromTo(
            el,
            { yPercent: speed * 0.5 },
            {
              yPercent: -speed * 0.5,
              ease: "none",
              scrollTrigger: { trigger: ".mk-staging", start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        // Photos open from the bottom edge and settle from a zoom
        gsap.utils.toArray<HTMLElement>(".mk-photo").forEach((photo, i) => {
          gsap
            .timeline({ scrollTrigger: { trigger: ".mk-staging", start: "top 70%", once: true }, delay: i * 0.15 })
            .fromTo(
              photo,
              { clipPath: "inset(100% 0% 0% 0% round 1.5rem)" },
              { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", duration: 1.3, ease: "expo.inOut" },
            )
            .from(photo.querySelector("img"), { scale: 1.3, duration: 1.8, ease: "power3.out" }, "<0.1");
        });

        // "Show-ready" meter: fills a quarter for every ticked item
        const total = STAGING.length;
        let ticked = 0;
        const countEl = root.current?.querySelector<HTMLElement>(".mk-ready-count");
        const updateMeter = () => {
          if (countEl) countEl.textContent = String(ticked);
          gsap.to(".mk-ready-ring", { drawSVG: `${(ticked / total) * 100}%`, duration: 0.6, ease: "power2.out" });
          gsap.to(".mk-ready-label", { color: ticked === total ? "#9a7b45" : "rgba(11,22,38,0.5)", duration: 0.4 });
        };
        gsap.set(".mk-ready-ring", { drawSVG: "0%" });
        if (countEl) countEl.textContent = "0";

        // Checklist: each item ticks itself as it reaches the middle of the screen
        gsap.utils.toArray<HTMLElement>(".mk-check-item").forEach((item) => {
          const tl = gsap
            .timeline({ paused: true })
            .fromTo(item.querySelector(".mk-check-box"), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" })
            .fromTo(item.querySelector(".mk-check-path"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4, ease: "power2.out" })
            .fromTo(item.querySelector(".mk-check-text"), { opacity: 0.35, x: -8 }, { opacity: 1, x: 0, duration: 0.4 }, "<");
          ScrollTrigger.create({
            trigger: item,
            start: "top 62%",
            onEnter: () => {
              tl.play();
              ticked++;
              updateMeter();
            },
            onLeaveBack: () => {
              tl.reverse();
              ticked--;
              updateMeter();
            },
          });
        });

        /* 4. Partner cells flip in, batched as they enter the viewport */
        gsap.set(".mk-partner", { rotateX: -90, opacity: 0, transformPerspective: 600, transformOrigin: "50% 0%" });
        ScrollTrigger.batch(".mk-partner", {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { rotateX: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08 }),
        });
        const statTl = gsap
          .timeline({ scrollTrigger: { trigger: ".mk-net-stats", start: "top 85%", once: true } })
          .from(".mk-net-stat", { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 });
        gsap.utils.toArray<HTMLElement>(".mk-net-num").forEach((el, i) => {
          const target = Number(el.dataset.value);
          const n = { v: 0 };
          el.textContent = "0";
          statTl.to(
            n,
            { v: target, duration: 1.6, ease: "power2.out", onUpdate: () => void (el.textContent = String(Math.round(n.v))) },
            i * 0.12,
          );
        });
      });

      /* Partner grid on mouse devices: a gold glow follows the cursor, lighting up the 1px borders */
      mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", (ctx) => {
        const grid = root.current?.querySelector<HTMLElement>(".mk-partners");
        if (!grid) return;
        const addSafe = ctx.add.bind(ctx) as unknown as <A extends unknown[]>(name: string, fn: (...a: A) => void) => (...a: A) => void;
        gsap.set(".mk-glow", { xPercent: -50, yPercent: -50 });
        const toX = gsap.quickTo(".mk-glow", "x", { duration: 0.5, ease: "power3.out" });
        const toY = gsap.quickTo(".mk-glow", "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = grid.getBoundingClientRect();
          toX(e.clientX - r.left);
          toY(e.clientY - r.top);
        };
        const enter = addSafe("glowIn", () => gsap.to(".mk-glow", { opacity: 1, duration: 0.4 }));
        const leave = addSafe("glowOut", () => gsap.to(".mk-glow", { opacity: 0, duration: 0.6 }));
        grid.addEventListener("pointermove", move);
        grid.addEventListener("pointerenter", enter);
        grid.addEventListener("pointerleave", leave);
        return () => {
          grid.removeEventListener("pointermove", move);
          grid.removeEventListener("pointerenter", enter);
          grid.removeEventListener("pointerleave", leave);
        };
      });

      /* 2a. Desktop: pin the reach diagram and grow the rings with scroll */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const tiers = gsap.utils.toArray<HTMLElement>(".mk-tier");
        const rings = gsap.utils.toArray<SVGCircleElement>(".mk-ring");
        const fills = gsap.utils.toArray<SVGCircleElement>(".mk-ring-fill");
        const labels = gsap.utils.toArray<SVGTextElement>(".mk-ring-label");
        const bars = gsap.utils.toArray<HTMLElement>(".mk-tier-bar");

        gsap.set(rings, { drawSVG: "0%" });
        gsap.set([fills, labels], { opacity: 0 });
        gsap.set(tiers, { opacity: 0.28 });
        gsap.set(bars, { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".mk-reach",
            pin: true,
            start: "top top",
            end: "+=220%",
            scrub: 0.8,
          },
        });

        // Outlet tags wait for their tier's ring
        tiers.forEach((tier) => gsap.set(tier.querySelectorAll(".mk-outlet"), { opacity: 0, scale: 0.8 }));

        // Readout: one proxy runs 0 → 3 across the rings; its whole part picks the fact,
        // the fraction counts the number up (works the same scrolling back)
        const num = root.current?.querySelector<HTMLElement>(".mk-readout-num");
        const unit = root.current?.querySelector<HTMLElement>(".mk-readout-unit");
        const caption = root.current?.querySelector<HTMLElement>(".mk-readout-cap");
        const proxy = { t: 0 };
        let shown = -1;
        const renderReadout = () => {
          const idx = Math.min(READOUT.length - 1, Math.floor(proxy.t));
          const f = gsap.utils.clamp(0, 1, (proxy.t - idx) * 1.6);
          const item = READOUT[idx];
          if (num) num.textContent = String(Math.round(item.value * gsap.parseEase("power2.out")(f)));
          if (idx !== shown) {
            shown = idx;
            if (unit) unit.textContent = item.unit;
            if (caption) {
              caption.textContent = item.caption;
              gsap.fromTo(caption, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, overwrite: true });
            }
          }
        };
        renderReadout();
        tl.to(proxy, { t: READOUT.length, duration: READOUT.length, onUpdate: renderReadout }, 0);
        tl.from(".mk-readout", { opacity: 0, y: 20, duration: 0.3 }, 0);

        rings.forEach((ring, i) => {
          tl.to(tiers[i].querySelectorAll(".mk-outlet"), { opacity: 1, scale: 1, duration: 0.25, stagger: 0.08, ease: "back.out(2)" }, i + 0.35);
          tl.to(ring, { drawSVG: "100%", duration: 1, ease: "power1.inOut" }, i)
            .to(fills[i], { opacity: 1, duration: 0.6 }, i + 0.3)
            .to(labels[i], { opacity: 1, duration: 0.4 }, i + 0.5)
            .to(tiers[i], { opacity: 1, duration: 0.3 }, i)
            .to(bars[i], { scaleX: 1, duration: 1 }, i);
          if (i > 0) tl.to(tiers[i - 1], { opacity: 0.28, duration: 0.3 }, i);
        });
        tl.to(tiers, { opacity: 1, duration: 0.4 }, rings.length).to({}, { duration: 0.3 });
      });

      /* 2b. Smaller screens: rings draw once, tiers rise in */
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".mk-diagram", start: "top 75%", once: true } })
          .from(".mk-ring", { drawSVG: "0%", duration: 1.2, ease: "power2.inOut", stagger: 0.3 })
          .from([".mk-ring-fill", ".mk-ring-label"], { opacity: 0, duration: 0.6, stagger: 0.1 }, "-=0.6");
        gsap.utils.toArray<HTMLElement>(".mk-tier").forEach((tier) => {
          gsap.from(tier, {
            y: 40,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: tier, start: "top 85%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="marketing" ref={root} className="relative">
      {/* ---------- Headline + reach diagram (cream) ---------- */}
      <div className="overflow-hidden bg-cream text-ink">
        <div className="mx-auto max-w-7xl px-6 pt-24 lg:px-10 lg:pt-36">
          <p className="mb-8 flex items-center gap-4">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#9a7b45]">
              Our Online Marketing Strategy
            </span>
          </p>
          <h2 className="mk-title font-display text-[13vw] font-medium leading-[0.95] tracking-tight lg:text-[8.5vw] 2xl:text-[8rem]">
            <span className="mk-title-line block">We market your home</span>
            <span className="mk-title-line block text-right italic text-[#9a7b45]">to the world</span>
          </h2>
        </div>

        <div className="mk-reach">
          <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:min-h-svh lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-16">
            <ol className="flex flex-col gap-10 lg:col-span-5 lg:gap-8">
              {TIERS.map((t, i) => (
                <li key={t.title} className="mk-tier">
                  <div className="flex items-baseline gap-4">
                    <span className="font-display text-lg text-[#9a7b45]">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="font-display text-3xl xl:text-4xl">{t.title}</h3>
                  </div>
                  <div className="relative mt-4 h-px bg-ink/10">
                    <span className="mk-tier-bar absolute inset-0 bg-gold" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ink/65">{t.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {t.outlets.map((o) => (
                      <li
                        key={o}
                        className="mk-outlet rounded-full border border-ink/15 px-3 py-1 text-[11px] font-medium tracking-wide text-ink/70"
                      >
                        {o}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <div className="mk-diagram relative order-first mx-auto w-full max-w-[560px] lg:order-none lg:col-span-7 lg:max-w-[620px]">
              <svg viewBox="0 0 600 600" className="h-auto w-full overflow-visible" role="img" aria-label="Your listing's reach expanding from local to national to international audiences">
                {/* faint guide rings */}
                {RINGS.map((ring) => (
                  <circle key={`g${ring.r}`} cx="300" cy="300" r={ring.r} fill="none" stroke="var(--ink)" strokeOpacity="0.08" />
                ))}
                {/* translucent filled areas: overlapping inner areas read darker */}
                {RINGS.map((ring) => (
                  <circle
                    key={`f${ring.r}`}
                    className="mk-ring-fill"
                    cx="300"
                    cy="300"
                    r={ring.r}
                    fill="var(--gold)"
                    fillOpacity="0.06"
                  />
                ))}
                {/* drawn gold rings, starting from the top */}
                {RINGS.map((ring) => (
                  <circle
                    key={`r${ring.r}`}
                    className="mk-ring"
                    cx="300"
                    cy="300"
                    r={ring.r}
                    fill="none"
                    stroke="var(--gold)"
                    strokeWidth="1.5"
                    transform="rotate(-90 300 300)"
                  />
                ))}
                {/* orbiting dots */}
                {RINGS.map((ring, i) => (
                  <g key={`o${ring.r}`} className="mk-orbit">
                    <circle cx="300" cy={300 - ring.r} r={i === 2 ? 6 : 5} fill="var(--ink)" />
                    <circle cx={300 + ring.r} cy="300" r="3.5" fill="var(--gold)" />
                  </g>
                ))}
                {/* labels */}
                {RINGS.map((ring) => (
                  <text
                    key={`l${ring.r}`}
                    className="mk-ring-label"
                    x="300"
                    y={300 - ring.r + 26}
                    textAnchor="middle"
                    fill="var(--ink)"
                    fillOpacity="0.7"
                    fontSize="14"
                    letterSpacing="4"
                    style={{ fontFamily: "var(--font-sans)", textTransform: "uppercase" }}
                  >
                    {ring.label}
                  </text>
                ))}
                {/* centre: your home */}
                <circle className="mk-pulse" cx="300" cy="300" r="34" fill="var(--gold)" />
                <circle cx="300" cy="300" r="34" fill="var(--ink)" />
                <path
                  d="M286 302 300 289l14 13M290 298v14h20v-14"
                  fill="none"
                  stroke="var(--gold)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Live readout (desktop pinned mode only) */}
              <div aria-hidden className="mk-readout pointer-events-none absolute -right-4 top-0 hidden w-44 text-right lg:motion-safe:block xl:-right-10">
                <p className="font-display text-6xl leading-none tabular-nums">
                  <span className="mk-readout-num">0</span>
                  <span className="mk-readout-unit text-3xl text-[#9a7b45]" />
                </p>
                <p className="mk-readout-cap mt-2 text-[11px] uppercase leading-relaxed tracking-[0.2em] text-ink/55" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Staging (white) ---------- */}
      <div className="mk-staging overflow-hidden bg-white text-ink">
        <div className="mx-auto grid max-w-7xl items-center gap-20 px-6 py-28 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-40">
          <div className="relative h-[460px] sm:h-[560px] lg:col-span-6 lg:h-[640px]">
            <div data-speed="12" className="mk-photo absolute left-0 top-[6%] h-[72%] w-[66%] overflow-hidden rounded-3xl bg-cream shadow-2xl shadow-ink/10">
              <Image src="/images/pic3.png" alt="Bright living room with a blue sofa and full bookshelves" fill sizes="(min-width: 1024px) 30vw, 66vw" className="object-cover" />
            </div>
            <div data-speed="-22" className="mk-photo absolute right-0 top-0 h-[38%] w-[42%] overflow-hidden rounded-3xl bg-cream shadow-2xl shadow-ink/10 ring-8 ring-white">
              <Image src="/images/pic5.png" alt="Styled dresser with abstract floral art and a ceramic vase" fill sizes="(min-width: 1024px) 20vw, 42vw" className="object-cover" />
            </div>
            <div data-speed="30" className="mk-photo absolute bottom-0 right-[6%] h-[42%] w-[44%] overflow-hidden rounded-3xl bg-cream shadow-2xl shadow-ink/10 ring-8 ring-white">
              <Image src="/images/pic4.png" alt="Minimal bedside table with a plant and an alarm clock" fill sizes="(min-width: 1024px) 20vw, 44vw" className="object-cover" />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <p className="mb-6 flex items-center gap-4">
              <span className="h-px w-12 bg-gold" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#9a7b45]">
                Decor Guidance
              </span>
            </p>
            <h2 className="font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
              Staging that lets your home <span className="italic text-[#9a7b45]">shine</span>
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/65">
              Buyers decide quickly. We guide you through simple, intentional changes so every room
              photographs beautifully and feels inviting from the moment the door opens.
            </p>
            <ul className="mt-10 border-t border-ink/10">
              {STAGING.map((item) => (
                <li key={item} className="mk-check-item flex items-center gap-5 border-b border-ink/10 py-5">
                  <span className="mk-check-box grid size-9 shrink-0 place-items-center rounded-full bg-ink text-gold">
                    <svg aria-hidden viewBox="0 0 24 24" className="size-4">
                      <path className="mk-check-path" d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="mk-check-text font-display text-2xl leading-snug">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-4" aria-hidden>
              <svg viewBox="0 0 48 48" className="size-12 -rotate-90">
                <circle cx="24" cy="24" r="20" fill="none" stroke="var(--ink)" strokeOpacity="0.1" strokeWidth="2" />
                <circle className="mk-ready-ring" cx="24" cy="24" r="20" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <p className="text-[11px] uppercase tracking-[0.3em]">
                <span className="font-display text-2xl tracking-normal text-ink">
                  <span className="mk-ready-count">{STAGING.length}</span>/{STAGING.length}
                </span>
                <span className="mk-ready-label ml-3 text-ink/50">Show-ready</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Global network (dark navy) ---------- */}
      <div className="relative overflow-hidden bg-navy text-foreground">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-background/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 py-28 lg:px-10 lg:py-36">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.4em] text-gold">Global Network</p>
              <h2 className="font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
                Partners in luxury, <span className="italic text-gold">around the world</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed text-foreground/65 lg:col-span-5">
              Through our brokerage&apos;s founding membership in Luxury Portfolio International®, the
              luxury division of Leading Real Estate Companies of the World®, your listing is shared
              with a vast global audience of buyers and investors.
            </p>
          </div>

          <dl className="mk-net-stats mt-16 grid gap-8 border-y border-foreground/10 py-10 sm:grid-cols-3">
            {NETWORK_STATS.map((s) => (
              <div key={s.label} className="mk-net-stat flex flex-col-reverse">
                <dt className="mt-2 text-[11px] uppercase tracking-[0.2em] text-foreground/50">{s.label}</dt>
                <dd className="font-display text-6xl text-gold tabular-nums">
                  <span className="mk-net-num" data-value={s.value}>
                    {s.value}
                  </span>
                  {s.suffix}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mk-partners relative mt-16 overflow-hidden rounded-3xl bg-foreground/10">
            {/* Cursor glow: cells are opaque, so it only shows through the 1px gaps between them */}
            <span
              aria-hidden
              className="mk-glow pointer-events-none absolute left-0 top-0 size-[26rem] rounded-full opacity-0"
              style={{ background: "radial-gradient(circle, rgba(201,169,110,0.9), transparent 65%)" }}
            />
            <ul className="relative grid grid-cols-2 gap-px lg:grid-cols-4">
              {PARTNERS.map((p) => (
                <li
                  key={p}
                  className="mk-partner grid min-h-32 place-items-center bg-navy p-6 text-center font-display text-lg leading-snug text-foreground/85 transition-colors duration-500 hover:bg-[#123f61] hover:text-gold sm:text-xl"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
