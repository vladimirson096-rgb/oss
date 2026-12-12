# Motion: Design Read (frontend-atlas)

```
Direction:           Corporate-premium + Swiss / International Typographic (clinical precision for a medical brand)
Motion personality:  Swiss precise: 160 ms UI / 500-900 ms reveals, out-quart, 40-90 ms stagger, line masks, no parallax, no blur, no overshoot
Signature moment:    the implant screwing into bone in the Technology section (sticky track + GSAP scrub)
Supporting layer:    line-mask headline reveals (hero h1 on load, 3 section h2 on scroll), drawn step rule in "Как заказать",
                     press feedback on primary buttons, fitted OSSTEM wordmark as the footer finale
Stack:               CSS + GSAP (already in the project) because the signature is a scrubbed timeline; no Lenis:
                     a catalog/content page where native scroll, Find and the scrollbar matter
```

Rules kept from the skill:
- One signature per page (the implant). The video hero plays on its own and has a pause button (WCAG 2.2.2).
- No `pin: true`: it measured CLS 1.65 (1440) and 1.91 (390). The Technology section is a CSS sticky track; GSAP only scrubs.
- Reduced motion: every reveal shows the end state, the implant is drawn seated, video waits for the play button.
- Tokens live in `src/app/globals.css` (`--m-*`) and `src/lib/motion.ts`.

Audit: `AUDIT_BROWSER=/usr/bin/google-chrome node .claude/skills/frontend-atlas/scripts/motion-audit.mjs http://localhost:3000 --out motion-audit --widths 1440,390 --steps 16`
