"use client";

import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import Link from "next/link";

/**
 * Section 02 — Full-screen Hero reusing the uploaded evening dining video
 * with subtle GSAP scroll parallax and oversized editorial serif typography.
 */
export function StoryHero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[90svh] w-full flex-col justify-end overflow-hidden bg-[#090706] pb-8 pt-24 text-[#f6efe5] sm:pb-12 lg:pb-14"
    >
      {/* Background video wrapper driven by GSAP ScrollTrigger parallax */}
      <div
        data-parallax="hero"
        className="pointer-events-none absolute -inset-y-12 inset-x-0 overflow-hidden"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover object-center opacity-70"
        >
          <source src="/videos/nocturne-bg.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Layered moody Taj-inspired obsidian & deep burgundy scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(9,7,6,0.58) 0%, rgba(9,7,6,0.38) 38%, rgba(9,7,6,0.88) 84%, #090706 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 80% 25%, rgba(110,24,36,0.28) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-12">
        <div className="lg:col-span-8">
          <h1
            data-hero-item
            className="font-serif font-normal leading-[1.06] tracking-[-0.015em] text-[#fbf6ef]"
            style={{ fontSize: "clamp(2.15rem, 5.2vw, 4.75rem)" }}
          >
            Where Time
            <br />
            Slows. <span className="italic text-[#d2ad68]">And</span>
            <br />
            Senses Wake.
          </h1>
        </div>

        <div className="flex flex-col items-start gap-5 lg:col-span-4 lg:pb-1">
          <p
            data-hero-item
            className="max-w-sm text-[13px] leading-[1.7] text-[#d6cabd] sm:text-[14px]"
          >
            An intimate evening dining room shaped by candlelight, slow fire,
            and stoneware. Crafted to be experienced unhurried, course by
            course, long after dusk.
          </p>

          <div data-hero-item className="flex flex-wrap items-center gap-6">
            <a
              href="#reserve"
              className="group inline-flex items-center gap-2.5 bg-[#f6efe5] px-7 py-3.5 text-[11px] font-semibold tracking-[0.22em] text-[#090706] uppercase transition hover:bg-[#d2ad68]"
            >
              Reserve a Table
              <ArrowUpRight
                weight="bold"
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
            <Link
              href="/menu"
              className="border-b border-[#d2ad68]/65 pb-1 text-[11px] font-medium tracking-[0.22em] text-[#ebd094] uppercase transition hover:border-[#f6efe5] hover:text-[#f6efe5]"
            >
              View Menu
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <a
        href="#story"
        aria-label="Scroll to Our Story"
        className="relative z-10 mx-auto mt-8 flex w-full max-w-[1360px] items-center justify-between border-t border-[#f6efe5]/10 px-5 pt-4 text-[10.5px] tracking-[0.24em] text-[#a99a8c] uppercase transition hover:text-[#d2ad68] sm:mt-10 sm:px-8 lg:px-12"
      >
        <span>Scroll to begin the story</span>
        <span className="inline-flex items-center gap-2">
          <span>Chapter 01</span>
          <ArrowDown weight="regular" className="h-3.5 w-3.5 animate-bounce" />
        </span>
      </a>
    </section>
  );
}
