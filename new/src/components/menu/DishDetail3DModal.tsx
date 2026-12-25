"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bag,
  Clock,
  Fire,
  ForkKnife,
  Lightning,
  Minus,
  Pause,
  Play,
  Plus,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatCurrency } from "@/lib/format";
import type { MenuItem, SpiceLevel } from "@/types/restaurant";

interface DishDetail3DModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToOrder: (
    item: MenuItem,
    quantity: number,
    spiceLevel?: SpiceLevel,
    notes?: string
  ) => void;
}

const SPICE_LEVELS: SpiceLevel[] = ["No Spice", "Mild Spicy", "Signature Heat"];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Uses the dish's dedicated original video when set via `item.video`,
 * otherwise falls back to the best matching uploaded video in public/videos/.
 */
function resolveDishVideo(item: MenuItem): { src: string; isDedicated: boolean } {
  if (item.video) return { src: item.video, isDedicated: true };
  return { src: "/videos/dish-preview.mp4", isDedicated: true };
}

function DishDetailVideoContent({
  item,
  onClose,
  onAddToOrder,
}: {
  item: MenuItem;
  onClose: () => void;
  onAddToOrder: (
    item: MenuItem,
    quantity: number,
    spiceLevel?: SpiceLevel,
    notes?: string
  ) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(
    item.hasSpiceOption ? "Mild Spicy" : "No Spice"
  );
  const [notes, setNotes] = useState("");
  const [videoReady, setVideoReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [isMuted, setIsMuted] = useState(true);

  const videoInfo = resolveDishVideo(item);
  const totalPrice = item.price * quantity;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return;
    video.play().catch(() => {
      setIsPlaying(false);
    });
  }, [prefersReducedMotion]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !isMuted;
    video.muted = next;
    setIsMuted(next);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name} details`}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
      transition={{ duration: 0.32, ease: EASE_OUT }}
      onClick={(e) => e.stopPropagation()}
      className="relative flex max-h-[92vh] w-full max-w-[900px] flex-col overflow-hidden rounded-[26px] border border-[var(--border-strong)] bg-[var(--surface-modal)] text-[var(--text-primary)] shadow-[0_32px_90px_-12px_rgba(0,0,0,0.72)]"
    >
      {/* Scrollable interior */}
      <div className="flex-1 overflow-y-auto">
        {/* =======================================================
            Full-Frame Original Video Hero
            ======================================================= */}
        <div className="relative aspect-[16/9] max-h-[420px] w-full overflow-hidden bg-[#090706]">
          {/* Immediate dish poster underneath while video buffers */}
          <Image
            src={item.image}
            alt={item.name}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 900px"
            className="object-cover"
          />

          {/* Original looping video playing full-frame */}
          <video
            ref={videoRef}
            autoPlay={!prefersReducedMotion}
            loop
            muted={isMuted}
            playsInline
            preload="metadata"
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          >
            <source src={videoInfo.src} type="video/mp4" />
          </video>

          {/* Subtle cinematic edge gradients for crisp HUD legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/45"
          />

          {/* Top-left rating + order count pills */}
          <div className="absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2 sm:left-5 sm:top-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d2ad68]/45 bg-[#120b0c]/75 px-3 py-1 text-[11px] font-semibold text-[#ebd094] backdrop-blur-md">
              <Star weight="fill" className="h-3.5 w-3.5 text-[#ebd094]" />
              {item.specs.rating}
            </span>
            <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11px] font-medium text-[#f6efe5] backdrop-blur-md">
              {item.specs.ordersCount} ordered
            </span>
          </div>

          {/* Top-right Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish details"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/50 text-[#f6efe5] backdrop-blur-md transition hover:border-[#ebd094] hover:bg-[#3a151b] sm:right-5 sm:top-5"
          >
            <X weight="bold" className="h-4 w-4" />
          </button>

          {/* Bottom video controls & label */}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 pb-4 sm:px-5">
            <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[10.5px] font-medium tracking-[0.12em] text-[#ebd094] uppercase backdrop-blur-md">
              {videoInfo.isDedicated ? "Dish Video" : "Kitchen Video Preview"}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 text-[#f6efe5] backdrop-blur-md transition hover:border-[#ebd094] hover:text-[#ebd094]"
              >
                {isPlaying ? (
                  <Pause weight="fill" className="h-3.5 w-3.5" />
                ) : (
                  <Play weight="fill" className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 text-[#f6efe5] backdrop-blur-md transition hover:border-[#ebd094] hover:text-[#ebd094]"
              >
                {isMuted ? (
                  <SpeakerSlash weight="fill" className="h-3.5 w-3.5" />
                ) : (
                  <SpeakerHigh weight="fill" className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* =======================================================
            Details, Specifications & Ingredients Section
            ======================================================= */}
        <div className="space-y-6 p-5 sm:p-7">
          {/* Title, price & description */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-sans text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[1.75rem]">
                  {item.name}
                </h2>
                {item.mostOrdered && (
                  <span className="rounded-md bg-gradient-to-r from-[#7e1a28] to-[#56111b] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-[#fdf6ea]">
                    Most ordered
                  </span>
                )}
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">
                {item.description}
              </p>
            </div>

            <div className="flex shrink-0 items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0">
              {item.originalPrice && (
                <span className="text-xs text-[var(--text-faint)] line-through">
                  {formatCurrency(item.originalPrice)}
                </span>
              )}
              <span className="text-2xl font-bold text-[var(--accent-price)] tabular-nums">
                {formatCurrency(item.price)}
              </span>
            </div>
          </div>

          {/* 4-column Specifications strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                <Clock weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                Prep Time
              </div>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {item.prepMinutes} mins
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                <Lightning weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                Energy
              </div>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {item.specs.calories}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                <ForkKnife weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                Portion
              </div>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {item.specs.servingSize}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-3">
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                <Fire weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                Profile
              </div>
              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {item.specs.dietary ?? "Signature"}
              </p>
            </div>
          </div>

          {/* Ingredients section */}
          <div>
            <h3 className="mb-3 text-xs font-semibold tracking-[0.12em] text-[var(--text-secondary)] uppercase">
              Key Ingredients
            </h3>
            <div className="flex flex-wrap gap-2">
              {item.ingredients.map((ingredient) => (
                <span
                  key={ingredient}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-pill)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)]" />
                  {ingredient}
                </span>
              ))}
            </div>

            {item.specs.allergens && (
              <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
                <WarningCircle weight="duotone" className="h-3.5 w-3.5 shrink-0 text-[var(--accent-gold)]" />
                <span>
                  <strong className="font-medium text-[var(--text-secondary)]">
                    Allergens:
                  </strong>{" "}
                  {item.specs.allergens}
                </span>
              </p>
            )}
          </div>

          {/* Customization: Spice level + optional kitchen note */}
          <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
            {item.hasSpiceOption && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-[0.1em] text-[var(--text-secondary)] uppercase">
                  <Fire weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  Heat Preference
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SPICE_LEVELS.map((level) => {
                    const active = spiceLevel === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSpiceLevel(level)}
                        className={`cursor-pointer rounded-xl border px-2 py-2 text-[11px] font-medium ${
                          active
                            ? "border-[#a62d3d] bg-[#6e1824] text-[#fdf7ee]"
                            : "border-[var(--border-subtle)] bg-[var(--surface-input)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={item.hasSpiceOption ? "" : "sm:col-span-2"}>
              <label
                htmlFor="modal-special-notes"
                className="mb-2 block text-xs font-semibold tracking-[0.1em] text-[var(--text-secondary)] uppercase"
              >
                Special Instructions (Optional)
              </label>
              <input
                id="modal-special-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Sauce on the side, extra scallions..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pinned action bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] bg-[var(--surface-footer)] px-5 py-4 sm:px-7">
        {/* Quantity stepper */}
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-pill)] p-1">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[#932232]/15 hover:text-[var(--accent-price)]"
          >
            <Minus weight="bold" className="h-4 w-4" />
          </button>
          <span className="min-w-[2rem] text-center text-sm font-bold text-[var(--text-primary)] tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            aria-label="Increase quantity"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[#932232]/15 hover:text-[var(--accent-price)]"
          >
            <Plus weight="bold" className="h-4 w-4" />
          </button>
        </div>

        {/* Add to Order button */}
        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          onClick={() => {
            onAddToOrder(
              item,
              quantity,
              item.hasSpiceOption ? spiceLevel : undefined,
              notes.trim() || undefined
            );
            onClose();
          }}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#d2ad68]/50 bg-gradient-to-r from-[#6e1824] via-[#8f2030] to-[#5a141e] px-6 py-3.5 text-sm font-semibold tracking-[0.06em] text-[#fdf7ee] shadow-[0_12px_28px_-10px_rgba(147,34,50,0.8)] hover:from-[#821e2b] hover:to-[#701925] sm:flex-none sm:min-w-[260px]"
        >
          <Bag weight="duotone" className="h-4 w-4 text-[#ebd094]" />
          <span>Add to Order</span>
          <span className="text-[#ebd094] tabular-nums">
            · {formatCurrency(totalPrice)}
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}

export function DishDetail3DModal({
  item,
  onClose,
  onAddToOrder,
}: DishDetail3DModalProps) {
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="dish-video-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5"
        >
          <DishDetailVideoContent
            key={item.id}
            item={item}
            onClose={onClose}
            onAddToOrder={onAddToOrder}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
