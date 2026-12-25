"use client";

import Image from "next/image";

const EXPERIENCES = [
  {
    number: "01",
    eyebrow: "Signature Dish",
    title: "Stone-Bowl Wagyu Bibimbap",
    description:
      "Served sizzling in seasoned black stoneware so the rice forms a delicate golden crust — layered with charred wagyu, mountain greens, pasture yolk, and burgundy chili oil.",
    image: "/images/dish-bibimbap.jpg",
    note: "Served warm at the pass · Pairs with evening reds",
  },
  {
    number: "02",
    eyebrow: "Evening Ritual",
    title: "Midnight Cast-Iron Tteokbokki",
    description:
      "Slow-reduced crimson gochujang glaze coats tender rice cakes, smoked fish cake, and soft jammy eggs inside a heavy cast-iron vessel built for sharing.",
    image: "/images/dish-tteokbokki.jpg",
    note: "Customizable heat · Table centerpiece",
  },
  {
    number: "03",
    eyebrow: "Restorative Pour",
    title: "Golden Ginseng Broth",
    description:
      "Six-hour clarified broth steeped gently with ginseng root, red jujube dates, and sweet roasted garlic — quiet warmth crafted for unhurried late nights.",
    image: "/images/dish-samgyetang.jpg",
    note: "Chef's recommendation · Delicate herbal finish",
  },
  {
    number: "04",
    eyebrow: "Tasting Tray",
    title: "The Late-Night Course Tray",
    description:
      "A composed harmony of savory rolls, spiced broth, and house-fermented banchan presented together on dark walnut wood for a complete nocturnal ritual.",
    image: "/images/dish-meal-set-4.jpg",
    note: "Seasonal composition · Available nightly",
  },
];

/**
 * Section 05 — Signature Experiences.
 * Compact responsive alternating rows with crisp vertical pacing.
 */
export function StoryExperiences() {
  return (
    <section
      id="experiences"
      className="relative border-t border-[var(--story-border)] bg-[var(--story-bg-alt)] py-14 text-[var(--story-text)] sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 max-w-xl lg:mb-12">
          <p
            data-reveal="fade"
            className="text-[10.5px] font-medium tracking-[0.28em] text-[var(--story-accent)] uppercase"
          >
            03 / Signature Experiences
          </p>
          <h2
            data-reveal="heading"
            className="mt-3 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[var(--story-text)]"
            style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.1rem)" }}
          >
            Defining Moments of the{" "}
            <span className="italic text-[var(--story-accent)]">Evening</span>
          </h2>
        </div>

        <div className="space-y-12 lg:space-y-14">
          {EXPERIENCES.map((exp, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <article
                key={exp.number}
                className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-10"
              >
                <div
                  data-reveal="clip"
                  className={`relative aspect-[16/10] w-full overflow-hidden md:col-span-6 ${
                    reverse ? "md:order-2" : ""
                  }`}
                >
                  <div
                    data-parallax="subtle"
                    className="absolute -inset-y-6 inset-x-0"
                  >
                    <Image
                      src={exp.image}
                      alt={exp.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090706]/45 via-transparent to-transparent"
                  />
                </div>

                <div
                  data-reveal="fade"
                  className={`md:col-span-6 ${
                    reverse ? "md:order-1 md:pr-4" : "md:pl-4"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-lg italic text-[var(--story-accent)]">
                      {exp.number}
                    </span>
                    <span className="h-px w-8 bg-[var(--story-accent)]/45" />
                    <span className="text-[10.5px] font-medium tracking-[0.24em] text-[var(--story-muted)] uppercase">
                      {exp.eyebrow}
                    </span>
                  </div>

                  <h3
                    className="mt-3.5 font-serif font-normal leading-[1.12] text-[var(--story-text)]"
                    style={{ fontSize: "clamp(1.45rem, 2.5vw, 2.2rem)" }}
                  >
                    {exp.title}
                  </h3>

                  <p className="mt-3 max-w-md text-[13.5px] leading-[1.7] text-[var(--story-body)] sm:text-[14px]">
                    {exp.description}
                  </p>

                  <p className="mt-4 text-[10.5px] tracking-[0.2em] text-[var(--story-muted)] uppercase">
                    {exp.note}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
