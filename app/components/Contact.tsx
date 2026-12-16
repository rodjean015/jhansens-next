"use client";

import { useRef, useState, type FormEvent, type FocusEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);

const EMAIL = "luxuryhomesinwc@icloud.com";
const PHONE_DISPLAY = "(925) 553-6707";
const PHONE_TEL = "+19255536707";
const ADDRESS = "4733 Chabot Drive #100, Pleasanton, CA 94588";

const DETAILS = [
  {
    label: "Office",
    value: ADDRESS,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`,
    external: true,
  },
  { label: "Phone", value: PHONE_DISPLAY, href: `tel:${PHONE_TEL}` },
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
];

const MARQUEE_ITEMS = ["Work With Us", "Let's Talk", "Tri Valley Living", "Work With Us", "Let's Talk", "Tri Valley Living"];

const FIELDS = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel", required: false },
] as const;

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState("");

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* 1. Velocity-reactive marquee: drifts on its own, speeds up and skews with scroll */
        const inner = root.current?.querySelector<HTMLElement>(".ct-marquee-inner");
        if (!inner) return;
        let x = 0;
        let direction = 1;
        let boost = 0;
        const setX = gsap.quickSetter(inner, "xPercent");
        const skewTo = gsap.quickTo(".ct-marquee-inner", "skewX", { duration: 0.6, ease: "power3.out" });

        const tick = (_time: number, deltaMs: number) => {
          const speed = (2.2 + boost) * direction; // xPercent per second
          x -= speed * (deltaMs / 1000);
          x = gsap.utils.wrap(-50, 0, x);
          setX(x);
          boost *= 0.92;
        };
        gsap.ticker.add(tick);

        ScrollTrigger.create({
          trigger: ".ct-marquee",
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            direction = self.direction;
            boost = gsap.utils.clamp(0, 28, Math.abs(v) / 120);
            skewTo(gsap.utils.clamp(-12, 12, -v / 250));
          },
          onLeave: () => skewTo(0),
          onLeaveBack: () => skewTo(0),
        });

        /* 2. Heading: words come into focus out of a blur */
        SplitText.create(".ct-heading", {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              autoAlpha: 0,
              y: 30,
              filter: "blur(12px)",
              duration: 1.1,
              ease: "power3.out",
              stagger: 0.07,
              scrollTrigger: { trigger: ".ct-heading", start: "top 85%", once: true },
            }),
        });

        gsap.from(".ct-lead > *", {
          autoAlpha: 0,
          y: 20,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".ct-lead", start: "top 85%", once: true },
        });

        /* 3. Details: dividers draw across, then each row wipes in left to right */
        gsap
          .timeline({ scrollTrigger: { trigger: ".ct-details", start: "top 80%", once: true } })
          .from(".ct-divider", {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1,
            ease: "power3.inOut",
            stagger: 0.12,
          })
          .fromTo(
            ".ct-row",
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power4.inOut", stagger: 0.12 },
            0.25,
          );

        /* 4. Form card rises and its fields follow */
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: ".ct-card", start: "top 85%", once: true },
          })
          .from(".ct-card", { y: 80, autoAlpha: 0, duration: 1.1 })
          .from(".ct-field", { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, "-=0.6");

        /* 5. Magnetic submit button (mouse users only) */
        const magnet = root.current?.querySelector<HTMLElement>(".ct-magnet");
        if (!magnet || !window.matchMedia("(pointer: fine)").matches) {
          return () => gsap.ticker.remove(tick);
        }
        const btnX = gsap.quickTo(".ct-magnet-btn", "x", { duration: 0.5, ease: "power3.out" });
        const btnY = gsap.quickTo(".ct-magnet-btn", "y", { duration: 0.5, ease: "power3.out" });
        const lblX = gsap.quickTo(".ct-magnet-label", "x", { duration: 0.5, ease: "power3.out" });
        const lblY = gsap.quickTo(".ct-magnet-label", "y", { duration: 0.5, ease: "power3.out" });

        const onMove = (e: PointerEvent) => {
          const r = magnet.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          btnX(dx * 0.3);
          btnY(dy * 0.4);
          lblX(dx * 0.15);
          lblY(dy * 0.2);
        };
        const onLeave = () => {
          gsap.to([".ct-magnet-btn", ".ct-magnet-label"], {
            x: 0,
            y: 0,
            duration: 1,
            ease: "elastic.out(1, 0.35)",
            overwrite: true,
          });
        };
        magnet.addEventListener("pointermove", onMove);
        magnet.addEventListener("pointerleave", onLeave);

        return () => {
          gsap.ticker.remove(tick);
          magnet.removeEventListener("pointermove", onMove);
          magnet.removeEventListener("pointerleave", onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  /* Gold underline draws in on focus and retracts on blur if the field is empty */
  const onFocus = contextSafe((e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const line = e.currentTarget.parentElement?.querySelector(".ct-line");
    gsap.to(line ?? [], { scaleX: 1, transformOrigin: "left center", duration: 0.6, ease: "power3.out" });
  });
  const onBlur = contextSafe((e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.currentTarget.value) return;
    const line = e.currentTarget.parentElement?.querySelector(".ct-line");
    gsap.to(line ?? [], { scaleX: 0, transformOrigin: "right center", duration: 0.5, ease: "power3.in" });
  });

  const onSubmit = contextSafe((e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const lines = [get("message"), "", `Name: ${get("name")}`, `Email: ${get("email")}`];
    if (get("phone")) lines.push(`Phone: ${get("phone")}`);
    if (data.get("newsletter")) lines.push("", "Please also add me to the newsletter.");
    const body = lines.join("\n");

    const subject = encodeURIComponent(`Website enquiry from ${get("name")}`);
    window.location.assign(`mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`);

    setStatus("Your email app should now be open with your message ready to send.");
    gsap.fromTo(".ct-status", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" });
    gsap.fromTo(".ct-check", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.8, delay: 0.2, ease: "power2.inOut" });
  });

  return (
    <section id="contact" ref={root} className="relative overflow-hidden bg-cream text-ink">
      {/* ---------- Velocity marquee ---------- */}
      <div aria-hidden className="ct-marquee border-b border-ink/10 py-10 lg:py-14">
        <div className="ct-marquee-inner flex w-max whitespace-nowrap will-change-transform">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {MARQUEE_ITEMS.map((item, i) => (
                <span key={i} className="flex items-center">
                  <span
                    className={`font-display text-[17vw] leading-none tracking-tight lg:text-[11vw] ${
                      i % 2 ? "italic text-[#9a7b45]" : "text-ink"
                    }`}
                  >
                    {item}
                  </span>
                  <span className="mx-[3vw] text-[4vw] text-gold lg:text-[2.5vw]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Contact content ---------- */}
      <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 lg:grid-cols-12 lg:gap-12 lg:px-10 lg:py-32">
        <div className="lg:col-span-5">
          <p className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#9a7b45]">Contact</span>
          </p>
          <h2 className="ct-heading font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            Let&apos;s make your next move <span className="italic text-[#9a7b45]">effortless</span>
          </h2>
          <div className="ct-lead">
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink/65">
              With decades of experience in luxury Tri Valley real estate, our team is here to make your
              plans a reality. Whether you&apos;re buying or selling, we&apos;ll guide you every step of
              the way.
            </p>
          </div>

          <div className="ct-details mt-14">
            {DETAILS.map((d) => (
              <div key={d.label} className="relative py-6">
                <span className="ct-divider absolute inset-x-0 top-0 h-px bg-ink/15" />
                <div className="ct-row flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-8">
                  <p className="w-20 shrink-0 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink/45">
                    {d.label}
                  </p>
                  <p>
                    <a
                      href={d.href}
                      {...(d.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="font-display text-2xl leading-snug decoration-gold decoration-1 underline-offset-4 transition-colors hover:text-[#9a7b45] hover:underline"
                    >
                      {d.value}
                    </a>
                  </p>
                </div>
              </div>
            ))}
            <div className="relative py-6">
              <span className="ct-divider absolute inset-x-0 top-0 h-px bg-ink/15" />
              <span className="ct-divider absolute inset-x-0 bottom-0 h-px bg-ink/15" />
              <p className="ct-row text-[11px] font-semibold uppercase tracking-[0.3em] text-ink/45">
                Julie Hansen-Orvis · CA DRE# 00934447
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="ct-card rounded-[2rem] bg-white p-8 shadow-[0_40px_80px_-40px_rgba(11,22,38,0.35)] ring-1 ring-ink/5 sm:p-12">
            <h3 className="ct-field font-display text-3xl">Send us a message</h3>
            <p className="ct-field mt-2 text-sm text-ink/55">
              Tell us about your plans and we&apos;ll be in touch personally.
            </p>

            <form ref={form} onSubmit={onSubmit} className="mt-10 grid gap-8">
              <div className="grid gap-8 sm:grid-cols-2">
                {FIELDS.map((f) => (
                  <div key={f.name} className={`ct-field relative ${f.name === "phone" ? "sm:col-span-2" : ""}`}>
                    <input
                      id={`ct-${f.name}`}
                      name={f.name}
                      type={f.type}
                      autoComplete={f.autoComplete}
                      required={f.required}
                      placeholder=" "
                      onFocus={onFocus}
                      onBlur={onBlur}
                      className="peer block w-full border-0 border-b border-ink/20 bg-transparent pb-3 pt-6 text-base outline-none"
                    />
                    <label
                      htmlFor={`ct-${f.name}`}
                      className="pointer-events-none absolute left-0 top-6 origin-left text-sm text-ink/50 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:scale-90 peer-focus:text-[#9a7b45] peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-90"
                    >
                      {f.label}
                    </label>
                    <span className="ct-line absolute inset-x-0 bottom-0 h-px bg-gold" style={{ transform: "scaleX(0)" }} />
                  </div>
                ))}
              </div>

              <div className="ct-field relative">
                <textarea
                  id="ct-message"
                  name="message"
                  rows={4}
                  required
                  placeholder=" "
                  onFocus={onFocus}
                  onBlur={onBlur}
                  className="peer block w-full resize-none border-0 border-b border-ink/20 bg-transparent pb-3 pt-6 text-base outline-none"
                />
                <label
                  htmlFor="ct-message"
                  className="pointer-events-none absolute left-0 top-6 origin-left text-sm text-ink/50 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:scale-90 peer-focus:text-[#9a7b45] peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-90"
                >
                  How can we help?
                </label>
                <span className="ct-line absolute inset-x-0 bottom-0 h-px bg-gold" style={{ transform: "scaleX(0)" }} />
              </div>

              <label className="ct-field flex cursor-pointer items-center gap-3 text-sm text-ink/65">
                <input type="checkbox" name="newsletter" className="size-4 accent-[#9a7b45]" />
                Also subscribe me to the newsletter for market news and updates
              </label>

              <div className="ct-field flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="ct-magnet -m-4 shrink-0 p-4">
                  <button
                    type="submit"
                    className="ct-magnet-btn inline-flex h-16 whitespace-nowrap items-center justify-center rounded-full bg-ink px-10 text-xs font-semibold uppercase tracking-[0.25em] text-cream transition-colors hover:bg-[#9a7b45]"
                  >
                    <span className="ct-magnet-label inline-flex items-center gap-3">
                      Send Message
                      <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
                        <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                      </svg>
                    </span>
                  </button>
                </div>
                <p
                  role="status"
                  aria-live="polite"
                  className="ct-status invisible flex items-center gap-3 text-sm text-ink/70"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-6 shrink-0 text-[#9a7b45]">
                    <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.35" />
                    <path className="ct-check" d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {status}
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
