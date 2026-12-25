"use client";

import Image from "next/image";

/**
 * Section 07 — Ambience / The Atmosphere.
 * Balanced architectural gallery with responsive aspect ratios and tight spacing.
 */
export function StoryAmbience() {
  return (
    <section
      id="atmosphere"
      className="relative border-t border-[var(--story-border)] bg-[var(--story-bg)] py-14 text-[var(--story-text)] sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 grid grid-cols-1 gap-4 lg:mb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p
              data-reveal="fade"
              className="text-[10.5px] font-medium tracking-[0.28em] text-[var(--story-accent)] uppercase"
            >
              05 / The Atmosphere
            </p>
            <h2
              data-reveal="heading"
              className="mt-3 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[var(--story-text)]"
              style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.1rem)" }}
            >
              Shadow, Brass &amp;{" "}
              <span className="italic text-[var(--story-accent)]">Candlelit</span> Stillness
            </h2>
          </div>

          <p
            data-reveal="fade"
            className="max-w-md text-[13.5px] leading-[1.7] text-[var(--story-body)] sm:text-[14px] lg:col-span-5 lg:justify-self-end"
          >
            Arched dark walnut rooms, deep burgundy velvet, and softly pooled
            amber light soften the pace of the city outside — inviting quiet
            conversation well past midnight.
          </p>
        </div>

        {/* Wide architectural anchor image with capped height for balanced framing */}
        <div
          data-reveal="clip"
          className="relative aspect-[16/9] max-h-[460px] w-full overflow-hidden"
        >
          <div data-parallax="subtle" className="absolute -inset-y-8 inset-x-0">
            <Image
              src="/images/story-interior.jpg"
              alt="TAJ dining room with arched walnut paneling and candlelight"
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090706]/60 via-transparent to-transparent"
          />
          <p className="absolute bottom-4 left-4 text-[10.5px] tracking-[0.22em] text-[#f0e6d8]/85 uppercase sm:bottom-6 sm:left-6">
            Main Dining Room · Evening Service
          </p>
        </div>

        {/* Compact lower detail pair */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
          <figure className="md:col-span-7">
            <div
              data-reveal="clip"
              className="relative aspect-[16/10] w-full overflow-hidden"
            >
              <Image
                src="/images/dish-naengmyeon.jpg"
                alt="Hammered brass tableware glistening under warm light"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 55vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <figcaption className="mt-2.5 text-[10.5px] tracking-[0.18em] text-[var(--story-muted)] uppercase">
              Hammered brass &amp; hand-turned stoneware table settings
            </figcaption>
          </figure>

          <figure className="md:col-span-5">
            <div
              data-reveal="clip"
              className="relative aspect-[16/10] w-full overflow-hidden md:aspect-[4/3]"
            >
              <Image
                src="/images/story-chef-craft.jpg"
                alt="Warm spotlight over the chef's finishing pass"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <figcaption className="mt-2.5 text-[10.5px] tracking-[0.18em] text-[var(--story-muted)] uppercase">
              Intimate counter lighting &amp; unhurried pacing
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
