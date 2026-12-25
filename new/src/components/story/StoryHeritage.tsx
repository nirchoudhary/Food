"use client";

import Image from "next/image";

interface StoryHeritageProps {
  primaryImage: string;
  secondaryImage: string;
}

/**
 * Section 03 — Our Story / Heritage.
 * Balanced editorial proportions and tight vertical rhythm.
 */
export function StoryHeritage({
  primaryImage,
  secondaryImage,
}: StoryHeritageProps) {
  return (
    <section
      id="story"
      className="relative bg-[var(--story-bg-alt)] py-14 text-[var(--story-text)] sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial narrative column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p
                data-reveal="fade"
                className="text-[10.5px] font-medium tracking-[0.28em] text-[var(--story-accent)] uppercase"
              >
                01 / Our Story
              </p>

              <h2
                data-reveal="heading"
                className="mt-3 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[var(--story-text)]"
                style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.1rem)" }}
              >
                A Quiet Ritual
                <br />
                After <span className="italic text-[var(--story-accent)]">Dusk</span>
              </h2>

              <p
                data-reveal="fade"
                className="mt-5 max-w-md text-[13.5px] leading-[1.7] text-[var(--story-body)] sm:text-[14.5px]"
              >
                [Brand story placeholder] TAJ was conceived as a refuge from
                hurry — a room where warm amber light settles on dark wood,
                broths simmer slowly into the night, and every table feels like
                a private chapter.
              </p>

              <p
                data-reveal="fade"
                className="mt-3.5 max-w-md text-[13.5px] leading-[1.7] text-[var(--story-muted)] sm:text-[14px]"
              >
                Inspired by classic late-evening dining halls and contemporary
                Korean-fusion kitchens, our table unites warmth, precision, and
                quiet hospitality without spectacle.
              </p>
            </div>

            {/* Editorial pull quote */}
            <blockquote
              data-reveal="fade"
              className="mt-8 border-l border-[var(--story-accent)]/55 pl-5"
            >
              <p
                className="font-serif font-normal italic leading-[1.35] text-[var(--story-text)]"
                style={{ fontSize: "clamp(1.15rem, 1.8vw, 1.45rem)" }}
              >
                &ldquo;True hospitality is felt in the pauses between courses —
                the warmth of stoneware, the softness of the room.&rdquo;
              </p>
              <footer className="mt-2 text-[10.5px] tracking-[0.24em] text-[var(--story-accent)] uppercase">
                TAJ Philosophy
              </footer>
            </blockquote>
          </div>

          {/* Responsive editorial photography pair */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:gap-5 lg:col-span-7">
            <div
              data-reveal="clip"
              className="relative aspect-[16/11] w-full overflow-hidden sm:col-span-8 sm:aspect-[4/3] lg:aspect-[5/4]"
            >
              <div data-parallax="subtle" className="absolute -inset-y-6 inset-x-0">
                <Image
                  src={primaryImage}
                  alt="Warm candlelit interior mood at TAJ"
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 62vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090706]/50 via-transparent to-transparent"
              />
            </div>

            <div className="flex flex-col justify-end sm:col-span-4">
              <div
                data-reveal="clip"
                className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[3/4]"
              >
                <Image
                  src={secondaryImage}
                  alt="Curated stoneware dish prepared for evening service"
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, 22vw"
                  className="object-cover"
                />
              </div>
              <p className="mt-3 text-[10.5px] leading-relaxed tracking-[0.12em] text-[var(--story-muted)] uppercase">
                Nightly service from 6:00 PM with small-batch broths and
                hand-rolled signatures.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
