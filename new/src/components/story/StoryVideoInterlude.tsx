"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(ScrollTrigger);

interface StoryVideoInterludeProps {
  videoSrc?: string;
}

/**
 * Smooth cinematic video interlude placed right before Section 03 (Our Story).
 * Truly lazy-loads the video source only when scrolled near (rootMargin: 320px)
 * so initial page load transfers 0 bytes for this video, and pauses off-screen.
 */
export function StoryVideoInterlude({
  videoSrc = "/videos/story-interlude.mp4",
}: StoryVideoInterludeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Lazy-attach <source> only when user scrolls within 320px of the section
    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    loadObserver.observe(section);

    // Play only while visible for low CPU/battery usage
    const playObserver = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (!video) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && !prefersReduced) {
            video.play().catch(() => {
              // Ignore autoplay rejections gracefully
            });
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.12 }
    );
    playObserver.observe(section);

    const frame = frameRef.current;
    if (prefersReduced || !frame) {
      return () => {
        loadObserver.disconnect();
        playObserver.disconnect();
      };
    }

    // Smooth scroll-linked fade-in -> full clarity -> fade-out envelope
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 92%",
          end: "bottom 10%",
          scrub: 0.75,
        },
      });

      tl.fromTo(
        frame,
        { opacity: 0, scale: 0.94, y: 28 },
        { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "power2.out" }
      )
        .to(frame, {
          opacity: 1,
          scale: 1.015,
          y: -6,
          duration: 0.34,
          ease: "none",
        })
        .to(frame, {
          opacity: 0,
          scale: 0.965,
          y: -24,
          duration: 0.32,
          ease: "power2.in",
        });
    }, sectionRef);

    return () => {
      loadObserver.disconnect();
      playObserver.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Evening dining film preview"
      className="relative overflow-hidden bg-[var(--story-bg)] py-10 sm:py-14 lg:py-16"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div
          ref={frameRef}
          className="relative aspect-[16/9] max-h-[560px] w-full overflow-hidden bg-[#090706]"
        >
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            preload="none"
            className="h-full w-full object-cover object-center"
          >
            {shouldLoad && <source src={videoSrc} type="video/mp4" />}
          </video>

          {/* Soft cinematic edge vignette blending gently into Dark & Light themes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,7,6,0.32) 0%, transparent 22%, transparent 78%, rgba(9,7,6,0.38) 100%)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
