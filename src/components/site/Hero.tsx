"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ImplantScene, IMPLANT_TRAVEL } from "./ImplantScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TORQUE_MAX = 35;
const ARC_LEN = 151; // length of the gauge arc path below

type Props = { title: string; lead: string; note: string };

export function Hero({ title, lead, note }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const implant = q("#implant");
      const threads = q("#threads");
      const osteotomy = q("#osteotomy");
      const callouts = q("#callouts");
      const torqueArc = q("[data-torque-arc]");
      const torqueText = q("[data-torque-value]")[0] as HTMLElement | undefined;
      const intro = q("[data-intro]");

      const setTorque = (v: number) => {
        if (torqueText) torqueText.textContent = String(Math.round(v));
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(implant, { y: IMPLANT_TRAVEL });
        gsap.set(threads, { y: -IMPLANT_TRAVEL });
        gsap.set(osteotomy, { attr: { height: 182 } });
        gsap.set(callouts, { opacity: 1 });
        gsap.set(torqueArc, { strokeDashoffset: 0 });
        setTorque(TORQUE_MAX);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Page-load: text settles once, the scene waits for scroll.
        gsap.from(intro, {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
        });

        const state = { torque: 0 };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "bottom bottom",
            end: "+=110%",
            pin: true,
            scrub: 0.6,
          },
        });

        tl.to(implant, { y: IMPLANT_TRAVEL, duration: 1 }, 0)
          // Threads stay fixed in the bone while the body advances: reads as rotation.
          .to(threads, { y: -IMPLANT_TRAVEL, duration: 1 }, 0)
          .to(osteotomy, { attr: { height: 182 }, duration: 0.73 }, 0.27)
          .to(
            state,
            {
              torque: TORQUE_MAX,
              duration: 0.73,
              ease: "power2.in",
              onUpdate: () => setTorque(state.torque),
            },
            0.27,
          )
          .to(torqueArc, { strokeDashoffset: 0, duration: 0.73, ease: "power2.in" }, 0.27)
          .to(callouts, { opacity: 1, duration: 0.12 }, 0.9);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      className="relative overflow-hidden"
      aria-labelledby="hero-title"
    >
      <div className="mx-auto grid min-h-[100svh] max-w-[1240px] grid-cols-1 items-center gap-6 px-5 pt-20 pb-8 md:pt-24 md:grid-cols-[1.1fr_0.9fr] md:gap-10 md:px-8">
        <div className="max-w-[640px]">
          <h1 id="hero-title" data-intro className="t-display text-ink text-balance">
            {title}
          </h1>
          <p data-intro className="t-lead text-ink-soft mt-6 max-w-[52ch]">
            {lead}
          </p>
          <div data-intro className="mt-9 flex flex-wrap gap-3">
            <a
              href="#catalog"
              className="bg-gold text-ink hover:bg-gold-deep hover:text-paper inline-flex h-12 items-center rounded-full px-6 font-semibold md:h-13 md:px-7 transition-colors"
            >
              Открыть каталог
            </a>
            <a
              href="#contact"
              className="border-ink/25 text-ink hover:border-ink inline-flex h-12 items-center rounded-full border px-6 font-medium md:h-13 md:px-7 transition-colors"
            >
              Запросить счёт
            </a>
          </div>
        </div>

        <div className="relative mx-auto h-[52svh] w-full max-w-[420px] md:h-[82svh]">
          <ImplantScene />
          <figure
            className="bg-paper/85 absolute top-4 left-0 flex items-center gap-3 rounded-[var(--radius-m)] px-3 py-2 backdrop-blur md:top-10 md:-left-6"
            aria-label="Торк установки"
          >
            <svg viewBox="0 0 120 70" className="h-11 w-[76px]" aria-hidden>
              <path
                d="M 12 62 A 48 48 0 0 1 108 62"
                fill="none"
                stroke="var(--color-titanium-light)"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <path
                data-torque-arc
                d="M 12 62 A 48 48 0 0 1 108 62"
                fill="none"
                stroke="var(--color-gold)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ARC_LEN}
                strokeDashoffset={ARC_LEN}
              />
            </svg>
            <figcaption className="leading-tight">
              <span className="tabular font-display text-ink block text-2xl font-semibold">
                <span data-torque-value>0</span>
                <span className="text-titanium ml-1 text-sm font-normal">Н·см</span>
              </span>
              <span className="text-ink-soft text-xs">торк установки</span>
            </figcaption>
          </figure>
          <p className="text-ink-soft absolute bottom-2 left-0 text-xs md:text-sm">
            {note}
          </p>
        </div>
      </div>
    </section>
  );
}
