"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

type Props = { title: string; lead: string };

const VIDEO = "/video/osstem-commercial.mp4";
const POSTER = "/video/osstem-commercial-poster.jpg";

export function VideoHero({ title, lead }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  // Muted autoplay; with reduced motion the poster stays until the visitor presses play.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduce) {
      v.pause();
      return;
    }
    v.play().catch(() => setPlaying(false));
  }, [reduce]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="bg-night relative isolate flex min-h-[100svh] items-end overflow-hidden text-white"
    >
      <video
        ref={ref}
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        src={VIDEO}
        poster={POSTER}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {/* Legibility: dark from the bottom-left, the faces in the film stay visible top-right. */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(to bottom, rgba(13,15,18,0.7) 0%, rgba(13,15,18,0) 22%), linear-gradient(to top, rgba(13,15,18,0.92) 0%, rgba(13,15,18,0.55) 38%, rgba(13,15,18,0.1) 70%), linear-gradient(to right, rgba(13,15,18,0.6), rgba(13,15,18,0) 60%)",
        }}
      />

      <div className="mx-auto w-full max-w-[1240px] px-5 pt-32 pb-14 md:px-8 md:pb-20">
        <motion.p
          className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-medium backdrop-blur"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span className="bg-brand h-2 w-2 rounded-full" aria-hidden />
          Представительство в Ташкенте
        </motion.p>
        <motion.h1
          id="hero-title"
          className="t-display mt-5 max-w-[14ch] text-balance"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {title}
        </motion.h1>
        <motion.p
          className="t-lead mt-6 max-w-[52ch] text-white/85"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {lead}
        </motion.p>
        <motion.div
          className="mt-9 flex flex-wrap items-center gap-3"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <a
            href="#catalog"
            className="bg-brand hover:bg-brand-deep inline-flex h-13 items-center rounded-full px-7 font-semibold transition-colors"
          >
            Открыть каталог
          </a>
          <a
            href="#contact"
            className="inline-flex h-13 items-center rounded-full border border-white/40 px-7 font-medium transition-colors hover:border-white hover:bg-white/10"
          >
            Запросить счёт
          </a>
          <button
            type="button"
            onClick={toggle}
            data-testid="hero-video-toggle"
            className="ml-1 inline-flex h-13 items-center gap-2 rounded-full px-4 text-sm text-white/80 transition-colors hover:text-white"
            aria-label={playing ? "Остановить видео" : "Запустить видео"}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40">
              {playing ? (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <rect x="2" y="1" width="3" height="10" fill="currentColor" />
                  <rect x="7" y="1" width="3" height="10" fill="currentColor" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <path d="M3 1 L11 6 L3 11 Z" fill="currentColor" />
                </svg>
              )}
            </span>
            <span className="hidden sm:inline">{playing ? "Пауза" : "Смотреть ролик"}</span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
