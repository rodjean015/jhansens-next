"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";
import { whenIntroReady } from "../lib/intro";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin);

const LINKS = [
  { id: "services", label: "Services" },
  { id: "marketing", label: "Marketing" },
  { id: "about", label: "About" },
  { id: "gallery", label: "Gallery" },
  { id: "faq", label: "FAQ" },
];
const MOBILE_LINKS = [...LINKS, { id: "contact", label: "Contact" }];

export default function Navbar() {
  const root = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const menuOpen = useRef(false);
  const speed = useRef(1);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  /* ---------- Scroll behaviour, intro, mobile menu timeline ---------- */
  const { contextSafe } = useGSAP(
    () => {
      const header = root.current?.querySelector<HTMLElement>(".nb-bar");
      if (!header) return;

      // Section tracking for the active link (refreshPriority makes ScrollTrigger order
      // these by page position, after the pinned sections have added their spacing)
      // (elements are looked up on the document: string selectors would be scoped to the navbar)
      [...LINKS.map((l) => l.id), "testimonials", "contact"].forEach((id) => {
        const section = document.getElementById(id);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: "top 45%",
          end: "bottom 45%",
          refreshPriority: -1,
          onToggle: (self) => self.isActive && setActive(LINKS.some((l) => l.id === id) ? id : null),
          onLeaveBack: () => id === "services" && setActive(null),
        });
      });

      // Reading progress along the bottom edge
      gsap.fromTo(
        ".nb-progress",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } },
      );

      // Glass background once the page has scrolled a little
      const bgOn = gsap.to(".nb-bg", { opacity: 1, duration: 0.4, paused: true, ease: "power2.out" });
      const compact = gsap.to(".nb-inner", { paddingTop: 12, paddingBottom: 12, duration: 0.4, paused: true, ease: "power2.out" });

      // Hide while scrolling down, reveal on the way back up
      const hide = gsap.to(header, { yPercent: -100, duration: 0.45, paused: true, ease: "power3.inOut" });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          if (y > 40) {
            bgOn.play();
            compact.play();
          } else {
            bgOn.reverse();
            compact.reverse();
          }
          if (menuOpen.current) return;
          if (self.direction === 1 && y > 240) hide.play();
          else if (self.direction === -1) hide.reverse();
        },
      });

      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { reduce } = ctx.conditions as Record<string, boolean>;
          speed.current = reduce ? 0 : 1;

          /* Mobile menu: circular reveal from the toggle, links rise, details fade */
          menuTl.current = gsap
            .timeline({ paused: true, defaults: { ease: "power3.out" } })
            .set(".nb-menu", { visibility: "visible" })
            .fromTo(
              ".nb-menu",
              { clipPath: "circle(0% at calc(100% - 44px) 40px)" },
              { clipPath: "circle(150% at calc(100% - 44px) 40px)", duration: reduce ? 0 : 0.8, ease: "power3.inOut" },
            )
            .fromTo(".nb-menu-link", { yPercent: 110 }, { yPercent: 0, duration: reduce ? 0 : 0.7, stagger: 0.06 }, reduce ? 0 : 0.35)
            .fromTo(".nb-menu-meta", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.5 }, reduce ? 0 : "-=0.3")
            // hamburger morphs into a close icon
            .to(".nb-bar-top", { y: 0, rotation: 45, duration: reduce ? 0 : 0.4 }, 0)
            .to(".nb-bar-bot", { y: 0, rotation: -45, duration: reduce ? 0 : 0.4 }, 0);

          if (reduce) return;

          /* Intro: bar drops in, then its contents (held until the preloader lifts) */
          const intro = gsap
            .timeline({ paused: true, defaults: { ease: "power3.out" } })
            .from(header, { yPercent: -100, duration: 0.9 }, 0.5) // lands just after the curtains open
            .from(".nb-intro", { y: -14, autoAlpha: 0, duration: 0.7, stagger: 0.06 }, 0.8);
          return whenIntroReady(() => intro.play());
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  /* ---------- Sliding pill: follows hover, rests on the active link ---------- */
  const movePill = (id: string | null) =>
    contextSafe(() => {
      const link = id ? root.current?.querySelector<HTMLElement>(`.nb-link[data-id='${id}']`) : null;
      if (!link) {
        gsap.to(".nb-pill", { autoAlpha: 0, scale: 0.9, duration: 0.3 * speed.current });
        return;
      }
      gsap.to(".nb-pill", {
        x: link.getBoundingClientRect().left - link.closest("ul")!.getBoundingClientRect().left,
        width: link.offsetWidth,
        autoAlpha: 1,
        scale: 1,
        duration: 0.5 * speed.current,
        ease: "power3.out",
      });
    })();

  useEffect(() => {
    movePill(active);
    // movePill only touches refs and GSAP
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  /* ---------- Mobile menu ---------- */
  const setMenu = (next: boolean) => {
    menuOpen.current = next;
    setOpen(next);
    if (next) {
      gsap.to(root.current?.querySelector(".nb-bar") ?? [], { yPercent: 0, duration: 0.3 }); // make sure the bar is visible
      menuTl.current?.timeScale(1).play();
    } else {
      menuTl.current?.timeScale(1.6).reverse();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("overflow-hidden");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("overflow-hidden");
    };
    // setMenu only touches refs, state setters and GSAP
  }, [open]);

  /* ---------- Smooth anchor scrolling for every in-page link on the site ---------- */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const hash = a.getAttribute("href")!;
      const target = hash === "#top" || hash === "#" ? 0 : document.querySelector(hash);
      if (target === null) return;
      e.preventDefault();
      const wasOpen = menuOpen.current;
      if (wasOpen) setMenu(false);
      gsap.to(window, {
        scrollTo: { y: target, offsetY: hash === "#top" ? 0 : 72, autoKill: true },
        duration: speed.current ? 1.2 : 0,
        delay: wasOpen ? 0.35 : 0,
        ease: "power3.inOut",
      });
      history.replaceState(null, "", hash === "#top" ? location.pathname : hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div ref={root} className="nb text-foreground">
    <header className="nb-bar fixed inset-x-0 top-0 z-40">
      <div aria-hidden className="nb-bg absolute inset-0 border-b border-foreground/10 bg-background/75 opacity-0 backdrop-blur-xl" />

      <nav aria-label="Primary" className="nb-inner relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-6 lg:px-10">
        <a href="#top" className="nb-intro group flex items-center gap-3" aria-label="Hansen Partners, back to top">
          <span className="grid size-10 place-items-center rounded-full border border-gold/60 font-display text-lg text-gold transition-colors group-hover:bg-gold group-hover:text-background">
            JH
          </span>
          <span className="leading-tight">
            <span className="block font-display text-xl tracking-wide">Hansen Partners</span>
            <span className="block whitespace-nowrap text-[10px] uppercase tracking-[0.3em] text-foreground/50">
              Luxury Real Estate
            </span>
          </span>
        </a>

        {/* Desktop links with sliding pill */}
        <ul className="relative hidden items-center lg:flex" onMouseLeave={() => movePill(active)}>
          <span aria-hidden className="nb-pill pointer-events-none absolute left-0 top-0 h-full rounded-full bg-foreground/10 opacity-0" />
          {LINKS.map((l) => (
            <li key={l.id} className="nb-intro">
              <a
                href={`#${l.id}`}
                data-id={l.id}
                aria-current={active === l.id ? "true" : undefined}
                onMouseEnter={() => movePill(l.id)}
                onFocus={() => movePill(l.id)}
                onBlur={() => movePill(active)}
                className={`nb-link relative block rounded-full px-4 py-2.5 text-xs font-medium uppercase tracking-[0.22em] transition-colors xl:px-5 ${
                  active === l.id ? "text-gold" : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href="tel:+19255536707"
            className="nb-intro hidden whitespace-nowrap text-xs font-medium tracking-[0.15em] text-foreground/70 transition-colors hover:text-gold xl:inline"
          >
            (925) 553-6707
          </a>
          <a
            href="#contact"
            className="nb-intro hidden items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-foreground sm:inline-flex"
          >
            Contact
          </a>
          <button
            type="button"
            onClick={() => setMenu(!open)}
            aria-expanded={open}
            aria-controls="nb-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="nb-intro relative grid size-11 place-items-center rounded-full border border-foreground/20 transition-colors hover:border-gold lg:hidden"
          >
            <span aria-hidden className="nb-bar-top absolute h-px w-5 bg-current" style={{ translate: "none", transform: "translateY(-4px)" }} />
            <span aria-hidden className="nb-bar-bot absolute h-px w-5 bg-current" style={{ translate: "none", transform: "translateY(4px)" }} />
          </button>
        </div>
      </nav>

      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px">
        <div className="nb-progress h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} />
      </div>
    </header>

      {/* Mobile menu overlay */}
      <div
        id="nb-menu"
        aria-hidden={!open}
        inert={!open}
        className="nb-menu invisible fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-background px-6 pb-10 pt-28 lg:hidden"
        style={{ clipPath: "circle(0% at calc(100% - 44px) 40px)" }}
      >
        <ul className="flex flex-col gap-1">
          {MOBILE_LINKS.map((l, i) => (
            <li key={l.id} className="overflow-hidden">
              <a
                href={`#${l.id}`}
                className={`nb-menu-link flex items-baseline gap-4 py-2 font-display text-5xl transition-colors hover:text-gold sm:text-6xl ${
                  active === l.id ? "text-gold" : ""
                }`}
              >
                <span className="font-sans text-xs tracking-[0.2em] text-gold/70">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="nb-menu-meta mt-12 border-t border-foreground/10 pt-8 text-sm text-foreground/60">
          <a href="tel:+19255536707" className="block font-display text-2xl text-foreground">(925) 553-6707</a>
          <a href="mailto:luxuryhomesinwc@icloud.com" className="mt-1 block">luxuryhomesinwc@icloud.com</a>
          <p className="mt-4 text-[11px] uppercase tracking-[0.25em] text-foreground/40">4733 Chabot Drive #100, Pleasanton</p>
        </div>
      </div>
    </div>
  );
}
