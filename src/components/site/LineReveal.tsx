"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { DUR, EASE, STAGGER, SplitText, gsap, useGSAP } from "@/lib/motion";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** "scroll": reveal once when the heading enters; "load": reveal right after hydration (hero). */
  on?: "scroll" | "load";
  delay?: number;
};

/**
 * Headline lines slide up from behind masks (frontend-atlas scroll-gsap #4).
 * Headings only: aria "auto" puts aria-label on the heading and hides the split pieces.
 */
export function LineReveal({ as: Tag = "h2", children, className, id, on = "scroll", delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          autoSplit: true,
          aria: "auto",
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 110,
              duration: DUR.slow,
              ease: EASE.out,
              stagger: STAGGER.lines,
              delay,
              ...(on === "scroll" ? { scrollTrigger: { trigger: el, start: "top 88%", once: true } } : {}),
            });
          },
        });
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-split>
      {children}
    </Tag>
  );
}
