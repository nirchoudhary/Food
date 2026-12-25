"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface StoryCraftProps {
  craftImage: string;
  craftVideo?: string;
}

const PILLARS = [
  {
    index: "I",
    title: "Ingredient Selection",
    copy: "Cellar-aged kimchi, hand-roasted gim seaweed, heirloom short-grain rice, and prime marbled cuts chosen nightly for clarity of flavor.",
    image: "/images/dish-kimbab.jpg",
  },
  {
    index: "II",
    title: "Fire & Stoneware",
    copy: "Seasoned dolsot bowls and cast-iron pots hold heat long past plating — caramelizing rice crusts and deepening savory crimson glazes.",
    image: "/images/dish-tteokbokki.jpg",
  },
  {
    index: "III",
    title: "The Final Finish",
    copy: "Every plate exits with restraint: golden sesame oil, crisp scallion threads, velvety yolk, and balanced aromatics for evening palates.",
    image: "/images/dish-bibimbap.jpg",
  },
];

/**
 * Section 04 — The Art of Culinary Craft.
 * Smoothly crossfades the vertical craft video over the chef plating poster
 * whenever the guest scrolls into view, and pauses off-screen for performance.
 */
export function StoryCraft({
  craftImage,
  craftVideo = "/videos/story-craft.mp4",
}: StoryCraftProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [inView, setInView] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    // Lazy-attach video source only when user nears this section (~8.9 MB saved initially)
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

    const observer = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (!video) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            video.play().catch(() => {
              // Keep poster photo visible if autoplay is blocked
            });
          } else {
            setInView(false);
            video.pause();
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(section);
    return () => {
      loadObserver.disconnect();
      observer.disconnect();
    };
  }, []);

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative border-t border-[var(--story-border)] bg-[var(--story-bg)] py-14 text-[var(--story-text)] sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Chapter intro row */}
        <div className="mb-10 grid grid-cols-1 gap-4 lg:mb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p
              data-reveal="fade"
              className="text-[10.5px] font-medium tracking-[0.28em] text-[var(--story-accent)] uppercase"
            >
              02 / Culinary Craft
            </p>
            <h2
              data-reveal="heading"
              className="mt-3 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[var(--story-text)]"
              style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.1rem)" }}
            >
              The Art of{" "}
              <span className="italic text-[var(--story-accent)]">Measured</span> Preparation
            </h2>
          </div>
          <p
            data-reveal="fade"
            className="max-w-md text-[13.5px] leading-[1.7] text-[var(--story-body)] sm:text-[14px] lg:col-span-5 lg:justify-self-end"
          >
            Behind every quiet plate is patience — slow reductions, rested
            broths, precise heat, and deliberate minimalism that lets each
            ingredient speak clearly.
          </p>
        </div>

        {/* Hero feature video/poster + compact stacked craft sequence */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          <div
            data-reveal="clip"
            className="relative aspect-[16/10] w-full overflow-hidden bg-[#090706] sm:aspect-[4/3] lg:sticky lg:top-24 lg:col-span-5 lg:aspect-[4/4.3]"
          >
            <div data-parallax="subtle" className="absolute -inset-y-6 inset-x-0">
              {/* Immediate poster photo underneath for zero flash */}
              <Image
                src={craftImage}
                alt="Chef plating evening dish with precision"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />

              {/* Smoothly fading-in HD vertical video on entering the section */}
              <video
                ref={videoRef}
                loop
                muted
                playsInline
                preload="none"
                onLoadedData={() => setVideoReady(true)}
                onCanPlay={() => setVideoReady(true)}
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  inView && videoReady ? "opacity-100" : "opacity-0"
                }`}
              >
                {shouldLoad && <source src={craftVideo} type="video/mp4" />}
              </video>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090706]/70 via-transparent to-transparent"
            />
            <span className="absolute bottom-4 left-4 z-10 text-[10.5px] tracking-[0.22em] text-[#f0e6d8]/90 uppercase sm:bottom-5 sm:left-5">
              From Kitchen Pass to Stoneware
            </span>
          </div>

          <div className="divide-y divide-[var(--story-border)] lg:col-span-7">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                data-reveal="fade"
                className="grid grid-cols-1 gap-5 py-6 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-center"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden sm:col-span-5">
                  <Image
                    src={pillar.image}
                    alt={pillar.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, 24vw"
                    className="object-cover transition-transform duration-700 ease-out hover:scale-105"
                  />
                </div>
                <div className="sm:col-span-7 sm:pl-2">
                  <span className="font-serif text-base italic text-[var(--story-accent)]">
                    {pillar.index}.
                  </span>
                  <h3
                    className="mt-1 font-serif font-normal text-[var(--story-text)]"
                    style={{ fontSize: "clamp(1.35rem, 2.2vw, 1.85rem)" }}
                  >
                    {pillar.title}
                  </h3>
                  <p className="mt-2 max-w-md text-[13.5px] leading-[1.68] text-[var(--story-body)]">
                    {pillar.copy}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
