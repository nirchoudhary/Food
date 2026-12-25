"use client";

import Image from "next/image";

/**
 * Section 08 — Emotional Closing chapter.
 */
export function StoryClosing() {
  return (
    <section className="relative flex min-h-[52vh] w-full items-center justify-center overflow-hidden bg-[#090706] py-16 text-center text-[#f6efe5] sm:min-h-[58vh] sm:py-20">
      <div
        data-parallax="subtle"
        className="pointer-events-none absolute -inset-y-10 inset-x-0 overflow-hidden"
      >
        <Image
          src="/images/story-interior.jpg"
          alt="Evening light inside TAJ dining hall"
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover opacity-40"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 60% at 50% 50%, rgba(45,14,19,0.52) 0%, rgba(9,7,6,0.92) 78%, #090706 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-2xl px-5 sm:px-8">
        <p
          data-reveal="fade"
          className="text-[10.5px] font-medium tracking-[0.3em] text-[#d2ad68] uppercase"
        >
          An Invitation
        </p>

        <h2
          data-reveal="heading"
          className="mt-4 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[#fbf6ef]"
          style={{ fontSize: "clamp(1.85rem, 4vw, 3.4rem)" }}
        >
          Some Evenings Are Meant to Be{" "}
          <span className="italic text-[#d2ad68]">Lingered</span> Over
        </h2>

        <p
          data-reveal="fade"
          className="mx-auto mt-5 max-w-md text-[13.5px] leading-[1.75] text-[#d4c8ba] sm:text-[14.5px]"
        >
          Step inside as the city quiets. Take your seat beneath warm amber
          light, savor dishes finished moments before arrival, and let the night
          unfold on its own terms.
        </p>

        <div data-reveal="fade" className="mt-7 flex justify-center">
          <a
            href="#reserve"
            className="border-b border-[#d2ad68] pb-1 text-[11px] font-semibold tracking-[0.26em] text-[#ebd094] uppercase transition hover:border-[#f6efe5] hover:text-[#f6efe5]"
          >
            Join Us Tonight
          </a>
        </div>
      </div>
    </section>
  );
}
