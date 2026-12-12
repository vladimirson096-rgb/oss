"use client";

import { useRef } from "react";
import { DUR, EASE, STAGGER, gsap, useGSAP } from "@/lib/motion";
import { ImplantScene, IMPLANT_TRAVEL } from "./ImplantScene";

const TORQUE_MAX = 35;
const ARC_LEN = 151; // length of the gauge arc path below

type Props = { note: string };

export function ImplantStory({ note }: Props) {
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

      const build = (trigger: Element | null, start: string, end: string) => {
        const state = { torque: 0 };
        // No pin: the layout is a CSS sticky track (pin measured CLS 1.65), GSAP only scrubs.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger, start, end, scrub: 0.6 },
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
      };

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(intro, {
          y: 12,
          autoAlpha: 0,
          duration: DUR.slow,
          ease: EASE.out,
          stagger: STAGGER.lines,
          scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
        });
      });

      // Desktop: the section is 230svh tall, its grid sticks for the whole track.
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        build(root.current, "top top", "bottom bottom");
      });
      // Phones: no sticky (text and scene do not fit one screen); scrub while the scene crosses the viewport.
      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767px)", () => {
        build(q("[data-scene]")[0] ?? null, "top 85%", "bottom 40%");
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="technology"
      className="relative overflow-clip md:h-[230svh]"
      aria-labelledby="tech-title"
    >
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-6 px-5 pt-20 pb-8 md:sticky md:top-0 md:h-svh md:grid-cols-2 md:gap-10 md:px-8 md:pt-16">
        <div className="max-w-[560px]">
          <p data-intro className="t-eyebrow">
            Технология
          </p>
          <h2 id="tech-title" data-intro className="t-h2 mt-3 text-balance">
            Как имплант встаёт в кость
          </h2>
          <p data-intro className="t-lead text-ink-soft mt-6 max-w-[46ch]">
            Прокрутите страницу: имплант вкручивается в челюстную кость, а шкала показывает торк установки.
            Резьба держит имплант в кости уже в момент установки, это называется первичной стабильностью.
          </p>
          <dl data-intro className="border-ink/10 mt-9 grid max-w-[460px] grid-cols-3 border-t pt-6">
            <div>
              <dt className="text-ink-soft text-sm">Диаметр</dt>
              <dd className="font-display tabular mt-1 text-2xl font-extrabold">4.0 мм</dd>
            </div>
            <div>
              <dt className="text-ink-soft text-sm">Длина</dt>
              <dd className="font-display tabular mt-1 text-2xl font-extrabold">10 мм</dd>
            </div>
            <div>
              <dt className="text-ink-soft text-sm">Торк</dt>
              <dd className="font-display tabular mt-1 text-2xl font-extrabold">35 Н·см</dd>
            </div>
          </dl>
        </div>

        <div data-scene className="relative mx-auto h-[52svh] w-full max-w-[420px] md:h-[78svh]">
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
                stroke="var(--color-brand)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ARC_LEN}
                strokeDashoffset={ARC_LEN}
              />
            </svg>
            <figcaption className="leading-tight">
              <span className="tabular font-display text-ink block text-2xl font-extrabold">
                <span data-torque-value>0</span>
                <span className="text-titanium ml-1 text-sm font-normal">Н·см</span>
              </span>
              <span className="text-ink-soft text-xs">торк установки</span>
            </figcaption>
          </figure>
          <p className="text-ink-soft absolute bottom-2 left-0 text-xs md:text-sm">{note}</p>
        </div>
      </div>
    </section>
  );
}
