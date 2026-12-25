"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface MenuLoungePreviewProps {
  videoSrc?: string;
  posterSrc?: string;
}

/**
 * Preview tile in Section 06 ("04 / The Menu") routing to /menu.
 * Crossfades the uploaded menu lounge video over the bibimbap poster when
 * scrolled into view and pauses off-screen for smooth performance.
 */
export function MenuLoungePreview({
  videoSrc = "/videos/menu-lounge.mp4",
  posterSrc = "/images/dish-bibimbap.jpg",
}: MenuLoungePreviewProps) {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inView, setInView] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const el = linkRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    // Lazy-attach video source only when scrolled near (~12.5 MB saved on initial load)
    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    loadObserver.observe(el);

    const observer = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (!video) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            video.play().catch(() => {
              // Keep poster visible if autoplay is blocked
            });
          } else {
            setInView(false);
            video.pause();
          }
        });
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => {
      loadObserver.disconnect();
      observer.disconnect();
    };
  }, []);

  return (
    <Link
      ref={linkRef}
      href="/menu"
      data-reveal="clip"
      className="group relative block aspect-[16/10] w-full overflow-hidden bg-[#090706] lg:col-span-6"
      aria-label="Open full interactive menu"
    >
      <div data-parallax="subtle" className="absolute -inset-y-6 inset-x-0">
        {/* Instant poster underneath for zero flash */}
        <div
          className="h-full w-full bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
          style={{ backgroundImage: `url('${posterSrc}')` }}
        />

        {/* Smoothly fading video overlay */}
        <video
          ref={videoRef}
          loop
          muted
          playsInline
          preload="none"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
            inView && videoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          {shouldLoad && <source src={videoSrc} type="video/mp4" />}
        </video>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090706]/82 via-[#090706]/20 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-5 sm:p-6">
        <div>
          <p className="text-[10px] tracking-[0.24em] text-[#d2ad68] uppercase">
            Interactive Ordering Route
          </p>
          <p className="mt-1 font-serif text-xl font-normal text-[#fbf6ef] sm:text-2xl">
            Enter Menu Lounge
          </p>
        </div>
        <span className="border-b border-[#ebd094] pb-1 text-[10.5px] tracking-[0.2em] text-[#ebd094] uppercase transition group-hover:text-[#fbf6ef]">
          Explore →
        </span>
      </div>
    </Link>
  );
}
