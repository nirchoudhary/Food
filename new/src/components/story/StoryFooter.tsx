"use client";

import Link from "next/link";

/**
 * Section 10 — Minimal luxury hospitality footer (Dark & Light aware).
 */
export function StoryFooter() {
  return (
    <footer className="border-t border-[var(--story-border)] bg-[var(--story-bg)] py-12 text-[var(--story-text)] sm:py-14">
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-serif text-3xl font-normal tracking-[0.26em] uppercase">
              TAJ
            </p>
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-[var(--story-muted)]">
              Where time slows and senses wake. Late-evening dining crafted with
              restraint, warm candlelight, and deliberate hospitality.
            </p>
            <a
              href="#reserve"
              className="mt-5 inline-block border-b border-[var(--story-accent)]/75 pb-1 text-[11px] font-medium tracking-[0.24em] text-[var(--story-accent-soft)] uppercase transition hover:border-[var(--story-text)] hover:text-[var(--story-text)]"
            >
              Reserve a Table
            </a>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[10.5px] font-medium tracking-[0.26em] text-[var(--story-accent)] uppercase">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[var(--story-body)]">
              <li>
                <a href="#story" className="transition hover:text-[var(--story-text)]">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#craft" className="transition hover:text-[var(--story-text)]">
                  Culinary Craft
                </a>
              </li>
              <li>
                <a href="#experiences" className="transition hover:text-[var(--story-text)]">
                  Signature Experiences
                </a>
              </li>
              <li>
                <Link href="/menu" className="transition hover:text-[var(--story-text)]">
                  Full Ordering Menu
                </Link>
              </li>
              <li>
                <a href="#atmosphere" className="transition hover:text-[var(--story-text)]">
                  Atmosphere
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[10.5px] font-medium tracking-[0.26em] text-[var(--story-accent)] uppercase">
              Visit &amp; Connect
            </p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-[var(--story-body)]">
              <li>[Street Address Placeholder], Downtown District</li>
              <li>Open Daily · 6:00 PM – 2:00 AM</li>
              <li>[+1 (555) 000-0000]</li>
              <li>reservations@taj-dining.example</li>
            </ul>
            <div className="mt-5 flex items-center gap-5 text-[11px] tracking-[0.2em] text-[var(--story-muted)] uppercase">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-[var(--story-accent)]"
              >
                Instagram
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-[var(--story-accent)]"
              >
                Facebook
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--story-border)] pt-5 text-[10.5px] tracking-[0.18em] text-[var(--story-muted)] uppercase">
          <span>© TAJ. All rights reserved.</span>
          <span>Crafted for evening dining</span>
        </div>
      </div>
    </footer>
  );
}
