"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTheme } from "@/context/ThemeContext";
import { CinematicIntro } from "./CinematicIntro";
import { StoryHero } from "./StoryHero";
import { StoryNav } from "./StoryNav";

// Lazy-load below-the-fold chapters to shrink initial landing JS payload
const StoryVideoInterlude = dynamic(() =>
  import("./StoryVideoInterlude").then((m) => m.StoryVideoInterlude)
);
const StoryHeritage = dynamic(() =>
  import("./StoryHeritage").then((m) => m.StoryHeritage)
);
const StoryCraft = dynamic(() =>
  import("./StoryCraft").then((m) => m.StoryCraft)
);
const StoryExperiences = dynamic(() =>
  import("./StoryExperiences").then((m) => m.StoryExperiences)
);
const MenuLoungePreview = dynamic(() =>
  import("./MenuLoungePreview").then((m) => m.MenuLoungePreview)
);
const StoryAmbience = dynamic(() =>
  import("./StoryAmbience").then((m) => m.StoryAmbience)
);
const StoryClosing = dynamic(() =>
  import("./StoryClosing").then((m) => m.StoryClosing)
);
const StoryReservation = dynamic(() =>
  import("./StoryReservation").then((m) => m.StoryReservation)
);
const StoryFooter = dynamic(() =>
  import("./StoryFooter").then((m) => m.StoryFooter)
);

gsap.registerPlugin(ScrollTrigger);

/**
 * Orchestrates the 10-chapter luxury storytelling landing page while embedding
 * the existing protected <OrderWorkspace /> component untouched in Section 06.
 * Uses scoped gsap.context() instances with clean unmount disposal.
 */
export function StoryLandingPage() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroAnimatedRef = useRef(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [heroReady, setHeroReady] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === "light";

  const storyVars = (
    isLight
      ? {
          "--story-bg": "#faf7f2",
          "--story-bg-alt": "#f3ede4",
          "--story-bg-menu": "#efe8dd",
          "--story-text": "#1b1411",
          "--story-body": "#4d3f36",
          "--story-muted": "#726358",
          "--story-accent": "#8f5e1a",
          "--story-accent-soft": "#7e1a28",
          "--story-border": "rgba(110, 24, 36, 0.14)",
          "--story-cta-bg": "#1b1411",
          "--story-cta-text": "#faf7f2",
          "--story-cta-hover": "#7e1a28",
          "--story-input-bg": "#f3ede4",
        }
      : {
          "--story-bg": "#090706",
          "--story-bg-alt": "#0d0908",
          "--story-bg-menu": "#0b0807",
          "--story-text": "#fbf6ef",
          "--story-body": "#c8bcae",
          "--story-muted": "#a99a8c",
          "--story-accent": "#d2ad68",
          "--story-accent-soft": "#ebd094",
          "--story-border": "rgba(246, 239, 229, 0.1)",
          "--story-cta-bg": "#f6efe5",
          "--story-cta-text": "#090706",
          "--story-cta-hover": "#d2ad68",
          "--story-input-bg": "#0d0908",
        }
  ) as CSSProperties;

  // Scoped smooth anchor scrolling only while on the storytelling landing page
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = prev;
    };
  }, []);

  // ScrollTrigger animations — mounted once with proper cleanup
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      // Hero background video gentle scroll parallax
      gsap.to("[data-parallax='hero']", {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Gentle vertical parallax on editorial imagery (never inside Menu section)
      gsap.utils.toArray<HTMLElement>("[data-parallax='subtle']").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      });

      // Editorial serif heading reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal='heading']").forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Subtle copy / block reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal='fade']").forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.85,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Cinematic image clip-path curtain reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal='clip']").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(7% 0% 7% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.05,
            ease: "power3.out",
            clearProps: "clipPath",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => {
      ctx.revert();
    };
  }, []);

  // One-time staggered hero entrance synchronized with the rising intro curtain
  useEffect(() => {
    if (!heroReady || heroAnimatedRef.current || !pageRef.current) return;
    heroAnimatedRef.current = true;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-item]", {
        y: 28,
        opacity: 0,
        duration: 1.05,
        stagger: 0.12,
        delay: 0.22,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, pageRef);

    return () => {
      ctx.revert();
    };
  }, [heroReady]);

  return (
    <div
      ref={pageRef}
      data-theme={theme}
      style={storyVars}
      className="nocturne-theme-root relative bg-[var(--story-bg)] text-[var(--story-text)]"
    >
      {/* Section 01 — Cinematic Intro (reuses /videos/nocturne-bg.mp4) */}
      {introVisible && (
        <CinematicIntro
          visible={introVisible}
          onTransitionStart={() => setHeroReady(true)}
          onComplete={() => {
            setHeroReady(true);
            setIntroVisible(false);
          }}
          videoSrc="/videos/nocturne-bg.mp4"
        />
      )}

      {/* Minimal editorial header kept outside transformed containers so fixed works properly */}
      <div
        className={`transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          heroReady ? "opacity-100" : "opacity-0"
        }`}
      >
        <StoryNav />
      </div>

      {/* Synchronized Hero reveal (soft scale settle + fade as curtain lifts) */}
      <div
        className={`transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          heroReady
            ? "scale-100 opacity-100"
            : "scale-[1.035] opacity-75"
        }`}
      >
        {/* Section 02 — Hero Experience */}
        <StoryHero />
      </div>

      {/* Smooth fade-in / fade-out video interlude right before Section 03 */}
      <StoryVideoInterlude videoSrc="/videos/story-interlude.mp4" />

      {/* Section 03 — Our Story / Heritage */}
      <StoryHeritage
        primaryImage="/images/story-interior.jpg"
        secondaryImage="/images/story-chef-craft.jpg"
      />

      {/* Section 04 — The Art of Culinary Craft */}
      <StoryCraft craftImage="/images/story-chef-craft.jpg" />

      {/* Section 05 — Signature Experiences */}
      <StoryExperiences />

      {/* Section 06 — Editorial Menu Invitation routing to the dedicated /menu page
          (Protected <OrderWorkspace /> lives untouched on /menu, /orders, and /bill) */}
      <section
        id="menu-section"
        aria-label="Explore TAJ Menu"
        className="relative border-t border-[var(--story-border)] bg-[var(--story-bg-menu)] py-14 text-[var(--story-text)] sm:py-16 lg:py-20"
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p
                data-reveal="fade"
                className="text-[10.5px] font-medium tracking-[0.28em] text-[var(--story-accent)] uppercase"
              >
                04 / The Menu
              </p>

              <h2
                data-reveal="heading"
                className="mt-3 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[var(--story-text)]"
                style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.1rem)" }}
              >
                Compose Your{" "}
                <span className="italic text-[var(--story-accent)]">Evening</span> Table
              </h2>

              <p
                data-reveal="fade"
                className="mt-4 max-w-md text-[13.5px] leading-[1.7] text-[var(--story-body)] sm:text-[14px]"
              >
                Our complete evening menu opens in a dedicated ordering lounge —
                featuring curated categories, interactive 3D dish previews, live
                kitchen tracking, and seamless billing.
              </p>

              {/* Editorial menu categories index */}
              <div
                data-reveal="fade"
                className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2.5 border-t border-[var(--story-border)] pt-5 text-[12.5px] text-[var(--story-body)] sm:grid-cols-3"
              >
                {[
                  "Promo Signatures",
                  "Meal Sets",
                  "Slow-Simmered Soups",
                  "House Noodles",
                  "Evening Snacks",
                  "Wagyu Sandwiches",
                ].map((label) => (
                  <span key={label} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-[var(--story-accent)]" />
                    {label}
                  </span>
                ))}
              </div>

              {/* Clean route CTAs to dedicated /menu, /orders & /bill pages */}
              <div
                data-reveal="fade"
                className="mt-7 flex flex-wrap items-center gap-5"
              >
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2.5 bg-[var(--story-cta-bg)] px-7 py-3 text-[11px] font-semibold tracking-[0.22em] text-[var(--story-cta-text)] uppercase transition hover:bg-[var(--story-cta-hover)] hover:text-[#faf7f2]"
                >
                  Open Full Menu
                </Link>
                <Link
                  href="/orders"
                  className="border-b border-[var(--story-accent)]/70 pb-1 text-[11px] font-medium tracking-[0.22em] text-[var(--story-accent-soft)] uppercase transition hover:border-[var(--story-text)] hover:text-[var(--story-text)]"
                >
                  Track Order
                </Link>
                <Link
                  href="/bill"
                  className="border-b border-[var(--story-border)] pb-1 text-[11px] font-medium tracking-[0.22em] text-[var(--story-muted)] uppercase transition hover:border-[var(--story-accent)] hover:text-[var(--story-accent-soft)]"
                >
                  View Bill
                </Link>
              </div>
            </div>

            {/* Smooth video preview linking directly to /menu */}
            <MenuLoungePreview
              videoSrc="/videos/menu-lounge.mp4"
              posterSrc="/images/dish-bibimbap.jpg"
            />
          </div>
        </div>
      </section>

      {/* Section 07 — Ambience / The Atmosphere */}
      <StoryAmbience />

      {/* Section 08 — Emotional Closing */}
      <StoryClosing />

      {/* Section 09 — Reservation / Final CTA */}
      <StoryReservation />

      {/* Section 10 — Luxury Footer */}
      <StoryFooter />
    </div>
  );
}
