"use client";

import { useDict } from "@/i18n/client";

/**
 * Cross-section: gum, cortical and cancellous bone, Ø4.0 × 10 mm implant with a gold
 * anodized abutment. Element ids are animated by Hero.tsx.
 * Scale: 16 px per mm. Final platform position: bone crest (y = 400).
 */
export const IMPLANT_TRAVEL = 250;

const BODY = "M -32 0 L 32 0 L 31 12 L 27 150 Q 25 172 12 182 L -12 182 Q -25 172 -27 150 L -31 12 Z";

function Threads() {
  const lines = [];
  // Drawn over a long range so they can counter-move while the body descends.
  for (let y = -26; y < 460; y += 13) {
    lines.push(
      <path
        key={y}
        d={`M -40 ${y + 7} L 40 ${y}`}
        stroke="#5d6a73"
        strokeWidth={4.2}
        strokeLinecap="round"
        opacity={0.9}
      />,
    );
  }
  return <>{lines}</>;
}

function Trabeculae() {
  // Deterministic pseudo-random cells for the cancellous bone.
  const cells = [];
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 70; i++) {
    const x = 10 + rnd() * 400;
    const y = 440 + rnd() * 230;
    const rx = 6 + rnd() * 14;
    const ry = 4 + rnd() * 9;
    cells.push(
      <ellipse
        key={i}
        cx={x}
        cy={y}
        rx={rx}
        ry={ry}
        transform={`rotate(${Math.round(rnd() * 180)} ${x} ${y})`}
        fill="#c9c0ad"
        opacity={0.55}
      />,
    );
  }
  return <>{cells}</>;
}

export function ImplantScene() {
  const t = useDict();
  return (
    <svg viewBox="0 0 420 680" className="h-full w-full" role="img" aria-labelledby="implant-scene-title">
      <title id="implant-scene-title">{t.tech.sceneTitle}</title>
      <defs>
        <linearGradient id="ti-body" x1="0" x2="1">
          <stop offset="0" stopColor="#6f7c85" />
          <stop offset="0.32" stopColor="#d9e0e4" />
          <stop offset="0.5" stopColor="#aab5bc" />
          <stop offset="1" stopColor="#57636b" />
        </linearGradient>
        <linearGradient id="ti-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#8f6a12" />
          <stop offset="0.35" stopColor="#f1cf78" />
          <stop offset="0.55" stopColor="#c99a2e" />
          <stop offset="1" stopColor="#7a5a10" />
        </linearGradient>
        <clipPath id="implant-clip">
          <path d={BODY} />
        </clipPath>
        <clipPath id="bone-clip">
          <path d="M 0 340 H 420 V 656 Q 420 680 396 680 H 24 Q 0 680 0 656 Z" />
        </clipPath>
      </defs>

      {/* Bone */}
      <g clipPath="url(#bone-clip)">
        <rect x="0" y="400" width="420" height="280" fill="var(--color-bone)" />
        <Trabeculae />
        <rect x="0" y="400" width="420" height="30" fill="#ebe5d8" />
        <line x1="0" y1="430" x2="420" y2="430" stroke="#c4bba7" strokeWidth="1" />
      </g>

      {/* Osteotomy, grows as the implant enters */}
      <rect id="osteotomy" x="181" y="400" width="58" height="0" rx="4" fill="#9a907c" />

      {/* Gum */}
      <g clipPath="url(#bone-clip)">
        <path
          d="M 0 372 C 60 352 120 368 160 378 C 190 384 230 384 260 378 C 300 368 360 352 420 372 L 420 404 L 0 404 Z"
          fill="var(--color-gum)"
        />
      </g>

      {/* Implant: platform at y = 400 when translateY = 0 */}
      <g transform={`translate(210 ${400 - IMPLANT_TRAVEL})`}>
        <g id="implant">
          <g clipPath="url(#implant-clip)">
            <path d={BODY} fill="url(#ti-body)" />
            <g id="threads">
              <Threads />
            </g>
            <rect x="-34" y="-2" width="68" height="14" fill="#c3ccd2" />
          </g>
          {/* Abutment */}
          <path
            d="M -30 0 L -26 -14 L -18 -78 Q -17 -84 -11 -84 L 11 -84 Q 17 -84 18 -78 L 26 -14 L 30 0 Z"
            fill="url(#ti-gold)"
          />
          <rect x="-26" y="-18" width="52" height="5" rx="2" fill="#7a5a10" opacity="0.35" />
        </g>
      </g>

      {/* Callouts, visible when seated */}
      <g id="callouts" opacity="0" fontFamily="var(--font-sans)" fontSize="15" fill="var(--color-ink)">
        <line x1="246" y1="490" x2="330" y2="490" stroke="var(--color-ink)" strokeWidth="1" />
        <rect x="330" y="476" width="72" height="28" rx="14" fill="var(--color-gold)" />
        <text x="366" y="495" textAnchor="middle" fontWeight="600">
          Ø 4.0
        </text>
        <line x1="150" y1="400" x2="150" y2="582" stroke="var(--color-ink)" strokeWidth="1" />
        <line x1="142" y1="400" x2="158" y2="400" stroke="var(--color-ink)" strokeWidth="1" />
        <line x1="142" y1="582" x2="158" y2="582" stroke="var(--color-ink)" strokeWidth="1" />
        <text x="136" y="496" textAnchor="end">
          10 {t.tech.mm}
        </text>
      </g>
    </svg>
  );
}
