"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const EXPLORE = [
  { href: "#services", label: "Services" },
  { href: "#marketing", label: "Marketing" },
  { href: "#about", label: "About" },
  { href: "#gallery", label: "Gallery" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
];

const CONTACT = [
  { href: "tel:+19255536707", label: "(925) 553-6707" },
  { href: "mailto:luxuryhomesinwc@icloud.com", label: "luxuryhomesinwc@icloud.com" },
];

type Handler = (e: React.SyntheticEvent<HTMLElement>) => void;

/** Link whose label rolls up to reveal a gold copy on hover */
function RollLink({ href, label, onEnter, onLeave, external }: {
  href: string;
  label: string;
  onEnter: Handler;
  onLeave: Handler;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="ft-link inline-block"
    >
      <span className="relative block overflow-hidden">
        <span className="ft-roll block">{label}</span>
        <span aria-hidden className="ft-roll absolute left-0 block text-gold" style={{ top: "100%" }}>
          {label}
        </span>
      </span>
    </a>
  );
}

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const ring = useRef<gsap.core.Tween | null>(null);

  /* Live local time at the Pleasanton office (written straight to the DOM: no re-renders) */
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      hour: "numeric",
      minute: "2-digit",
    });
    const tick = () => {
      if (clock.current) clock.current.textContent = fmt.format(new Date());
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // 1. Parallax reveal (desktop, where the footer fits the screen): the content trails
      //    behind, as if it sat underneath the page
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        gsap.fromTo(
          ".ft-inner",
          { yPercent: -30 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        gsap.fromTo(
          ".ft-shade",
          { opacity: 0.85 },
          {
            opacity: 0,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 30%", scrub: true },
          },
        );
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {

        // 2. Headline lines rise out of masks
        SplitText.create(".ft-title", {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              stagger: 0.1,
              ease: "power4.out",
              scrollTrigger: { trigger: ".ft-title", start: "top 85%" },
            }),
        });

        gsap.from(".ft-cta, .ft-top", {
          autoAlpha: 0,
          y: 30,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ft-title", start: "top 80%" },
        });

        // 3. Column rules draw across, then their contents fade up
        const colTl = gsap.timeline({ scrollTrigger: { trigger: ".ft-cols", start: "top 88%" } });
        gsap.utils.toArray<HTMLElement>(".ft-col").forEach((col, i) => {
          colTl
            .from(col.querySelector(".ft-rule"), { scaleX: 0, duration: 0.9, ease: "power3.inOut" }, i * 0.1)
            .from(
              col.querySelectorAll(".ft-item"),
              { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: "power3.out" },
              i * 0.1 + 0.35,
            );
        });

        // 4. Giant wordmark: letters rise in a wave, scrubbed to the last stretch of the page
        SplitText.create(".ft-mark", {
          type: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 105,
              rotate: 6,
              ease: "power2.out",
              stagger: 0.04,
              scrollTrigger: { trigger: ".ft-mark-wrap", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
            }),
        });

        // 5. Rotating "back to top" ring
        ring.current = gsap.to(".ft-ring", { rotation: 360, duration: 18, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
        return () => {
          ring.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  /* Hover handlers (contextSafe is created inside the handler, as the React Compiler lint requires) */
  const roll = (el: HTMLElement, on: boolean) =>
    contextSafe(() => {
      gsap.to(el.querySelectorAll(".ft-roll"), { yPercent: on ? -100 : 0, duration: 0.45, ease: "power3.out", overwrite: true });
    })();
  const enter: Handler = (e) => roll(e.currentTarget, true);
  const leave: Handler = (e) => roll(e.currentTarget, false);

  const topHover = (on: boolean) =>
    contextSafe(() => {
      if (ring.current) gsap.to(ring.current, { timeScale: on ? 6 : 1, duration: 0.6, ease: "power2.out" });
      gsap.to(".ft-top-arrow", { y: on ? -4 : 0, color: on ? "#000916" : "#f5f2ec", duration: 0.4, ease: "power3.out" });
      gsap.to(".ft-top-disc", { scale: on ? 1 : 0, duration: 0.45, ease: "power3.out" });
    })();

  return (
    <footer ref={root} className="relative overflow-hidden bg-background text-foreground">
      <div aria-hidden className="ft-shade pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />

      <div className="ft-inner relative">
        {/* ---------- Closing statement ---------- */}
        <div className="mx-auto grid max-w-7xl gap-10 px-6 pb-16 pt-24 lg:grid-cols-[1fr_auto] lg:items-end lg:px-10 lg:pb-20 lg:pt-32">
          <div>
            <p className="mb-6 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.35em] text-gold">
              <span className="h-px w-12 bg-gold" /> Hansen Partners
            </p>
            <h2 className="ft-title max-w-3xl font-display text-5xl leading-[1.04] sm:text-6xl lg:text-7xl">
              Ready when you are, <em className="text-gold">wherever you&rsquo;re headed.</em>
            </h2>
            <a
              href="#contact"
              className="ft-cta mt-10 inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-gold px-7 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-background transition-colors hover:bg-foreground"
            >
              Start a conversation <span aria-hidden>→</span>
            </a>
          </div>

          <a
            href="#top"
            aria-label="Back to top"
            onMouseEnter={() => topHover(true)}
            onMouseLeave={() => topHover(false)}
            onFocus={() => topHover(true)}
            onBlur={() => topHover(false)}
            className="ft-top relative grid size-32 shrink-0 place-items-center lg:size-36"
          >
            <svg viewBox="0 0 120 120" aria-hidden className="ft-ring absolute inset-0 size-full text-foreground/60">
              <defs>
                <path id="ft-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
              </defs>
              <text className="fill-current uppercase" style={{ fontSize: 9.5 }}>
                {/* textLength spreads the text evenly around the full circumference (2π·46) */}
                <textPath href="#ft-circle" textLength={288} lengthAdjust="spacing">
                  Back to top · Back to top · Back to top ·
                </textPath>
              </text>
            </svg>
            <span className="relative grid size-14 place-items-center overflow-hidden rounded-full border border-gold/60">
              <span aria-hidden className="ft-top-disc absolute inset-0 rounded-full bg-gold" style={{ transform: "scale(0)" }} />
              <svg aria-hidden viewBox="0 0 24 24" className="ft-top-arrow relative size-5" style={{ color: "#f5f2ec" }} fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </span>
          </a>
        </div>

        {/* ---------- Columns ---------- */}
        <div className="ft-cols mx-auto grid max-w-7xl gap-12 px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          <div className="ft-col">
            <span className="ft-rule mb-6 block h-px origin-left bg-foreground/15" />
            <p className="ft-item mb-5 text-[11px] font-medium uppercase tracking-[0.3em] text-foreground/40">Office</p>
            <address className="ft-item not-italic leading-relaxed text-foreground/80">
              4733 Chabot Drive #100
              <br />
              Pleasanton, CA 94588
            </address>
            <div className="ft-item mt-4 text-sm text-foreground/60">
              <RollLink
                href="https://maps.google.com/?q=4733+Chabot+Drive+%23100+Pleasanton+CA+94588"
                label="Get directions ↗"
                onEnter={enter}
                onLeave={leave}
                external
              />
            </div>
          </div>

          <div className="ft-col">
            <span className="ft-rule mb-6 block h-px origin-left bg-foreground/15" />
            <p className="ft-item mb-5 text-[11px] font-medium uppercase tracking-[0.3em] text-foreground/40">Contact</p>
            <ul className="space-y-2 text-foreground/80">
              {CONTACT.map((c) => (
                <li key={c.href} className="ft-item">
                  <RollLink href={c.href} label={c.label} onEnter={enter} onLeave={leave} />
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-col">
            <span className="ft-rule mb-6 block h-px origin-left bg-foreground/15" />
            <p className="ft-item mb-5 text-[11px] font-medium uppercase tracking-[0.3em] text-foreground/40">Explore</p>
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-foreground/80">
                {EXPLORE.map((l) => (
                  <li key={l.href} className="ft-item">
                    <RollLink href={l.href} label={l.label} onEnter={enter} onLeave={leave} />
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="ft-col">
            <span className="ft-rule mb-6 block h-px origin-left bg-foreground/15" />
            <p className="ft-item mb-5 text-[11px] font-medium uppercase tracking-[0.3em] text-foreground/40">Local time</p>
            <p className="ft-item font-display text-4xl tabular-nums">
              <span ref={clock}>&nbsp;</span>
            </p>
            <p className="ft-item mt-2 text-sm text-foreground/50">Pleasanton, California</p>
          </div>
        </div>
        
        {/* ---------- Base ---------- */}
        <div className="border-t border-foreground/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-6 text-[11px] tracking-[0.1em] text-foreground/40 sm:flex-row sm:justify-between lg:px-10">
            <p>© 2026 Hansen Partners · CA DRE# 00934447</p>
            <p>Website designed &amp; developed by Rodjean Verzosa</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
