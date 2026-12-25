"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ForkKnife } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

export interface NocturneWelcomeProps {
  /** Controls visibility when used as a dismissible overlay */
  isOpen?: boolean;
  /** Called when guest clicks "Explore Menu" */
  onExploreMenu: () => void;
  /** Called when guest clicks "Order Now" */
  onOrderNow: () => void;
  /** Optional custom video path */
  videoSrc?: string;
  /** Optional fallback poster/background photography path */
  posterSrc?: string;
  /** Restaurant logo wordmark */
  brandName?: string;
}

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NocturneWelcome({
  isOpen = true,
  onExploreMenu,
  onOrderNow,
  videoSrc = "/videos/nocturne-bg.mp4",
  posterSrc,
  brandName = "The Nocturne",
}: NocturneWelcomeProps) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  // Subtle parallax tracking for desktop pointers
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 45, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 45, damping: 20 });

  const mediaX = useTransform(smoothX, [-1, 1], ["-2%", "2%"]);
  const mediaY = useTransform(smoothY, [-1, 1], ["-2%", "2%"]);

  useEffect(() => {
    if (!isOpen || prefersReducedMotion) return;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerX.set(nx);
      pointerY.set(ny);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [isOpen, prefersReducedMotion, pointerX, pointerY]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (prefersReducedMotion) {
      vid.pause();
      return;
    }
    if (isOpen) {
      vid.play().catch(() => {
        // Autoplay may be restricted in some browsers
      });
    }
  }, [isOpen, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          key="nocturne-welcome"
          role="dialog"
          aria-modal="true"
          aria-label={`Welcome to ${brandName}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.03,
            transition: { duration: 0.65, ease: EASE_CINEMATIC },
          }}
          transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#090706] text-[#f4ece0]"
        >
          {/* Layer 1: Smooth fade-in looping background video over pure obsidian */}
          <motion.div
            style={prefersReducedMotion ? undefined : { x: mediaX, y: mediaY }}
            initial={prefersReducedMotion ? { scale: 1 } : { scale: 1.06 }}
            animate={prefersReducedMotion ? { scale: 1 } : { scale: 1 }}
            transition={{ duration: 1.8, ease: EASE_CINEMATIC }}
            className="pointer-events-none absolute -inset-6 overflow-hidden bg-[#090706]"
          >
            {/* Optional poster only when explicitly supplied */}
            {posterSrc && (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-80"
                style={{ backgroundImage: `url(${posterSrc})` }}
              />
            )}

            {/* Smooth fade-in background video */}
            {!prefersReducedMotion && (
              <motion.video
                ref={videoRef}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                poster={posterSrc}
                onLoadedData={() => setVideoReady(true)}
                onCanPlay={() => setVideoReady(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: videoReady ? 0.85 : 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full w-full object-cover object-center"
              >
                <source src={videoSrc} type="video/mp4" />
              </motion.video>
            )}
          </motion.div>

          {/* Layer 2: Cinematic Nocturne vignette — deep obsidian, warm brown & burgundy */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgba(9,7,6,0.38) 0%, rgba(18,10,9,0.68) 42%, rgba(9,7,6,0.92) 72%, rgba(9,7,6,0.97) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 55% at 88% 18%, rgba(110,24,36,0.38) 0%, transparent 65%), radial-gradient(ellipse 55% 45% at 15% 88%, rgba(92,38,20,0.36) 0%, transparent 70%)",
            }}
          />

          {/* Subtle grain overlay */}
          <div
            aria-hidden="true"
            className="nocturne-grain pointer-events-none absolute inset-0 opacity-25"
          />

          {/* Main editorial content matching "The Nocturne" composition */}
          <main className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center px-6 py-4 sm:px-10 lg:grid-cols-12 lg:px-16">
            {/* Left breathing space showing the background video */}
            <div className="hidden lg:col-span-5 lg:block" />

            {/* Right editorial serif typography + subtitle + CTAs */}
            <div className="flex flex-col justify-center lg:col-span-7 lg:pl-8">
              <motion.h1
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.28, ease: EASE_CINEMATIC }}
                className="font-serif text-[3.1rem] font-normal leading-[0.98] tracking-[-0.02em] text-[#f6efe5] sm:text-[4.6rem] lg:text-[5.8rem]"
              >
                <span className="block">Where Time</span>
                <span className="block">
                  Slows. <span className="text-[#d2ad68]">And</span>
                </span>
                <span className="block">Senses Wake.</span>
              </motion.h1>

              {/* Two-column editorial narrative matching the reference art */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.5, ease: EASE_CINEMATIC }}
                className="mt-8 grid max-w-2xl grid-cols-1 gap-5 text-[13px] leading-relaxed text-[#b9aa9a] sm:grid-cols-2 sm:gap-8 sm:text-[14px]"
              >
                <p>
                  Dining after dark is a ritual — a balance of mood, flavor, and
                  light. Every detail moves like a scene: the cork&apos;s sigh, the
                  candle&apos;s glow, the quiet drift of smoke.
                </p>
                <p>
                  Each night is crafted to awaken the senses. Light and shadow,
                  warmth and silence — forming a space that breathes after
                  midnight.
                </p>
              </motion.div>

              {/* Action buttons: highlighted "Explore Menu" + "Order Now" */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.66, ease: EASE_CINEMATIC }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <motion.button
                  type="button"
                  onClick={onExploreMenu}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.025, y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full border border-[#d2ad68]/75 bg-gradient-to-r from-[#6e1824] via-[#8c2130] to-[#56141d] px-8 py-4 text-sm font-semibold tracking-[0.14em] text-[#fdf7ee] uppercase shadow-[0_0_32px_rgba(147,34,50,0.58),0_0_0_1px_rgba(210,173,104,0.22)] transition-all hover:shadow-[0_0_46px_rgba(210,173,104,0.35),0_0_34px_rgba(147,34,50,0.75)]"
                >
                  <ForkKnife weight="duotone" className="h-4 w-4 text-[#ebd094]" />
                  <span>Explore Menu</span>
                  <ArrowRight className="h-4 w-4 text-[#ebd094] transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onOrderNow}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.02, y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#d2ad68]/40 bg-[#140e0c]/75 px-8 py-4 text-sm font-medium tracking-[0.14em] text-[#ebd094] uppercase backdrop-blur-md transition-colors hover:border-[#ebd094] hover:bg-[#231713]"
                >
                  Order Now
                </motion.button>
              </motion.div>
            </div>
          </main>

          {/* Subtle footer strip */}
          <motion.footer
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.85 }}
            className="relative z-10 flex w-full flex-wrap items-center justify-between gap-4 border-t border-[#d2ad68]/12 px-6 py-4 text-[11px] tracking-[0.2em] text-[#9f9082] uppercase sm:px-10 lg:px-16"
          >
            <span>Open Daily · 6:00 PM – 2:00 AM</span>
            <span className="text-[#d2ad68]/80">
              Live Kitchen Tracking · Seamless Table Ordering
            </span>
          </motion.footer>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
