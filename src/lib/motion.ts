"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// Swiss precise preset (frontend-atlas motion-principles #21). Mirrors the --m-* CSS tokens.
export const DUR = { ui: 0.16, reveal: 0.5, slow: 0.9 } as const;
export const EASE = { out: "power4.out", move: "power3.inOut" } as const;
export const STAGGER = { lines: 0.09, items: 0.04 } as const;

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export { gsap, ScrollTrigger, SplitText, useGSAP };
