"use client";

import { ArrowUpRight, CheckCircle } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";

/**
 * Section 09 — Reservation / Final CTA.
 * Clearly presents this as a reservation inquiry (no fake backend confirmation
 * is claimed since no reservation API exists in this project).
 */
export function StoryReservation() {
  const [name, setName] = useState("");
  const [guests, setGuests] = useState("2 Guests");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("8:00 PM");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="reserve"
      className="relative border-t border-[var(--story-border)] bg-[var(--story-bg-alt)] py-14 text-[var(--story-text)] sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
        {/* Left: Hospitality details (placeholders clearly labeled) */}
        <div className="lg:col-span-5">
          <p
            data-reveal="fade"
            className="text-[10.5px] font-medium tracking-[0.28em] text-[var(--story-accent)] uppercase"
          >
            06 / Reservations
          </p>
          <h2
            data-reveal="heading"
            className="mt-3 font-serif font-normal leading-[1.08] tracking-[-0.015em] text-[var(--story-text)]"
            style={{ fontSize: "clamp(1.85rem, 3.6vw, 3.1rem)" }}
          >
            Reserve Your{" "}
            <span className="italic text-[var(--story-accent)]">Evening</span> Table
          </h2>

          <p
            data-reveal="fade"
            className="mt-4 max-w-md text-[13.5px] leading-[1.7] text-[var(--story-body)] sm:text-[14px]"
          >
            Intimate seating for dinners, quiet celebrations, and late-evening
            tastings. Walk-ins are warmly welcomed as seating allows.
          </p>

          <dl
            data-reveal="fade"
            className="mt-7 space-y-4 border-t border-[var(--story-border)] pt-6 text-[13.5px]"
          >
            <div>
              <dt className="text-[10.5px] tracking-[0.26em] text-[var(--story-accent)] uppercase">
                Location
              </dt>
              <dd className="mt-1 text-[var(--story-body)]">
                [Street Address Placeholder], Downtown District
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] tracking-[0.26em] text-[var(--story-accent)] uppercase">
                Hours
              </dt>
              <dd className="mt-1 text-[var(--story-body)]">
                Open Daily · 6:00 PM – 2:00 AM
              </dd>
            </div>
            <div>
              <dt className="text-[10.5px] tracking-[0.26em] text-[var(--story-accent)] uppercase">
                Concierge
              </dt>
              <dd className="mt-1 text-[var(--story-body)]">
                [+1 (555) 000-0000] · reservations@taj-dining.example
              </dd>
            </div>
          </dl>
        </div>

        {/* Right: Refined inquiry form (minimal underlines, zero boxy cards) */}
        <div
          data-reveal="fade"
          className="flex flex-col justify-center lg:col-span-7 lg:pl-12"
        >
          {submitted ? (
            <div className="border-t border-b border-[var(--story-accent)]/40 py-10">
              <CheckCircle
                weight="duotone"
                className="h-9 w-9 text-[var(--story-accent)]"
              />
              <h3 className="mt-4 font-serif text-3xl font-normal text-[var(--story-text)]">
                Inquiry Noted, {name}
              </h3>
              <p className="mt-3 max-w-md text-[14px] leading-relaxed text-[var(--story-body)]">
                Demo preview only — no live reservation backend is connected
                yet. Connect your booking API to confirm requests for{" "}
                <span className="text-[var(--story-accent-soft)]">{guests}</span>
                {date ? ` on ${date}` : ""} at{" "}
                <span className="text-[var(--story-accent-soft)]">{time}</span>.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 cursor-pointer border-b border-[var(--story-accent)] pb-1 text-[11px] font-medium tracking-[0.24em] text-[var(--story-accent-soft)] uppercase"
              >
                Modify Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10.5px] tracking-[0.24em] text-[var(--story-muted)] uppercase">
                    Full Name
                  </span>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full border-b border-[var(--story-border)] bg-transparent pb-3 text-[15px] text-[var(--story-text)] placeholder:text-[var(--story-muted)]/65 transition focus:border-[var(--story-accent)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[10.5px] tracking-[0.24em] text-[var(--story-muted)] uppercase">
                    Party Size
                  </span>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="mt-2 w-full border-b border-[var(--story-border)] bg-[var(--story-input-bg)] pb-3 text-[15px] text-[var(--story-text)] transition focus:border-[var(--story-accent)] focus:outline-none"
                  >
                    <option>2 Guests</option>
                    <option>3 Guests</option>
                    <option>4 Guests</option>
                    <option>6 Guests</option>
                    <option>Private Dining (8+)</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[10.5px] tracking-[0.24em] text-[var(--story-muted)] uppercase">
                    Preferred Date
                  </span>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-2 w-full border-b border-[var(--story-border)] bg-transparent pb-3 text-[15px] text-[var(--story-text)] transition focus:border-[var(--story-accent)] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-[10.5px] tracking-[0.24em] text-[var(--story-muted)] uppercase">
                    Preferred Seating
                  </span>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-2 w-full border-b border-[var(--story-border)] bg-[var(--story-input-bg)] pb-3 text-[15px] text-[var(--story-text)] transition focus:border-[var(--story-accent)] focus:outline-none"
                  >
                    <option>6:30 PM</option>
                    <option>7:30 PM</option>
                    <option>8:00 PM</option>
                    <option>9:30 PM</option>
                    <option>11:00 PM</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                <button
                  type="submit"
                  className="group inline-flex cursor-pointer items-center gap-3 bg-[var(--story-cta-bg)] px-8 py-3.5 text-[11px] font-semibold tracking-[0.24em] text-[var(--story-cta-text)] uppercase transition hover:bg-[var(--story-cta-hover)] hover:text-[#faf7f2]"
                >
                  Request Reservation
                  <ArrowUpRight
                    weight="bold"
                    className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </button>
                <p className="text-[11px] text-[var(--story-muted)]">
                  Request preview · No live booking backend attached
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
