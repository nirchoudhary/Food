"use client";

import { useEffect, useRef, useState } from "react";

interface CinematicIntroProps {
  visible: boolean;
  /** Called right when the exit curtain begins so the Hero can cross-reveal smoothly */
  onTransitionStart?: () => void;
  /** Called after the exit transition finishes and the intro can unmount */
  onComplete: () => void;
  videoSrc?: string;
}

const EXIT_DURATION_MS = 1050;

/**
 * Section 01 — Full-screen cinematic intro reusing the existing project video.
 * Exits with a synchronized velvet curtain lift, soft title drift, and gold
 * horizon seam so the landing page reveals continuously with zero abrupt cut.
 */
export function CinematicIntro({
  visible,
  onTransitionStart,
  onComplete,
  videoSrc = "/videos/nocturne-bg.mp4",
}: CinematicIntroProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const [videoReady, setVideoReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    onTransitionStart?.();
    window.setTimeout(() => {
      onComplete();
    }, EXIT_DURATION_MS);
  };

  useEffect(() => {
    if (!visible) return;
    completedRef.current = false;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      onTransitionStart?.();
      onComplete();
      return;
    }

    // Lock background scroll only while the intro covers the viewport
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {
        // Autoplay fallback: dark editorial reveal still completes smoothly
      });
    }

    const totalMs = 3400;
    const started = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - started) / totalMs) * 100);
      setProgress(pct);
      if (pct < 100 && !completedRef.current) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        finishIntro();
      }
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="TAJ introductory film"
      style={{
        clipPath: exiting ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)",
        transition: `clip-path ${EXIT_DURATION_MS}ms cubic-bezier(0.76, 0, 0.24, 1), opacity ${EXIT_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#090706] text-[#f6efe5] ${
        exiting ? "pointer-events-none opacity-95" : "opacity-100"
      }`}
    >
      {/* Existing background video with smooth fade-in & subtle exit scale */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onLoadedData={() => setVideoReady(true)}
        onCanPlay={() => setVideoReady(true)}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          exiting ? "scale-[1.06] opacity-25" : videoReady ? "scale-100 opacity-55" : "scale-[1.03] opacity-0"
        }`}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>

      {/* Atmospheric obsidian vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 65% at 50% 50%, rgba(9,7,6,0.28) 0%, rgba(9,7,6,0.88) 78%, #090706 100%)",
        }}
      />

      {/* Minimal top strip */}
      <div
        className={`relative z-10 flex items-center justify-between px-6 py-6 transition-all duration-500 sm:px-10 lg:px-16 ${
          exiting ? "-translate-y-4 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <span className="text-[11px] font-medium tracking-[0.32em] text-[#d2ad68]/90 uppercase">
          Evening Experience
        </span>
        <button
          type="button"
          onClick={finishIntro}
          className="cursor-pointer border-b border-[#f6efe5]/30 pb-1 text-[11px] font-medium tracking-[0.26em] text-[#f6efe5]/80 uppercase transition hover:border-[#d2ad68] hover:text-[#d2ad68]"
        >
          Skip Intro
        </button>
      </div>

      {/* Centered editorial brand reveal (lifts gently just before curtain clears) */}
      <div
        className={`relative z-10 flex flex-col items-center px-6 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          exiting ? "-translate-y-10 scale-[0.97] opacity-0" : "translate-y-0 scale-100 opacity-100"
        }`}
      >
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#d2ad68]/45 bg-[#120d0b]/55 backdrop-blur-sm">
          <span className="relative block h-4 w-4 rounded-full bg-gradient-to-tr from-[#9b6a2c] via-[#d2ad68] to-[#f8e7b0]">
            <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full bg-[#120d0b]" />
          </span>
        </div>

        <h2
          className="font-serif font-normal tracking-[0.28em] text-[#f6efe5] uppercase"
          style={{ fontSize: "clamp(2.5rem, 6vw, 4.75rem)" }}
        >
          TAJ
        </h2>

        <p className="mt-4 max-w-md text-[12px] tracking-[0.3em] text-[#c2b4a5] uppercase">
          Dining After Dark · Fine Kitchen &amp; Ritual
        </p>
      </div>

      {/* Minimal bottom progress hairline */}
      <div
        className={`relative z-10 px-6 pb-8 transition-opacity duration-400 sm:px-10 lg:px-16 ${
          exiting ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="mx-auto h-px w-full max-w-md overflow-hidden bg-[#f6efe5]/15">
          <div
            className="h-full bg-gradient-to-r from-[#8f2030] via-[#d2ad68] to-[#ebd094] transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Fine champagne-gold horizon edge riding the rising curtain */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#d2ad68] to-transparent transition-opacity duration-300 ${
          exiting ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
