"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Bag,
  Clock,
  Cube,
  Fire,
  ForkKnife,
  Lightning,
  Minus,
  Plus,
  Star,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";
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

function DishDetail3DContent({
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
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(
    item.hasSpiceOption ? "Mild Spicy" : "No Spice"
  );
  const [notes, setNotes] = useState("");
  const [spinCount, setSpinCount] = useState(0);

  // Interactive 3D tilt tracking inside the hero stage
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 180, damping: 22 });
  const sy = useSpring(my, { stiffness: 180, damping: 22 });

  const rotateY = useTransform(sx, [-0.5, 0.5], [-18, 18]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [15, -15]);
  const sheenX = useTransform(sx, [-0.5, 0.5], ["10%", "90%"]);
  const sheenY = useTransform(sy, [-0.5, 0.5], ["10%", "90%"]);
  const sheenBackground = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x} ${y}, rgba(255,235,180,0.34) 0%, rgba(255,255,255,0.06) 36%, transparent 65%)`
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleStageMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const totalPrice = item.price * quantity;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name} details`}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 16 }}
      transition={{ duration: 0.36, ease: EASE_OUT }}
      onClick={(e) => e.stopPropagation()}
      className="relative flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface-modal)] text-[var(--text-primary)] shadow-[0_32px_90px_-12px_rgba(0,0,0,0.72)]"
    >
      {/* Scrollable interior so mobile viewports stay comfortable */}
      <div className="flex-1 overflow-y-auto">
        {/* =======================================================
            3D Floating Hero Stage (inspired by layered poster card)
            ======================================================= */}
        <div
          onPointerMove={handleStageMove}
          onPointerLeave={handleStageLeave}
          className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden px-6 pb-8 pt-14 sm:min-h-[360px] sm:px-10"
          style={{
            background:
              "radial-gradient(ellipse 75% 80% at 50% 45%, rgba(147,34,50,0.88) 0%, rgba(88,18,28,0.92) 48%, rgba(28,11,13,0.98) 100%)",
          }}
        >
          {/* Subtle top-left rating + ordered count pill */}
          <div className="absolute left-5 top-5 z-20 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d2ad68]/45 bg-[#1a0d0f]/75 px-3 py-1 text-[11px] font-semibold text-[#ebd094] backdrop-blur-md">
              <Star weight="fill" className="h-3.5 w-3.5 text-[#ebd094]" />
              {item.specs.rating}
            </span>
            <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1 text-[11px] font-medium text-[#f6efe5]/90 backdrop-blur-md">
              {item.specs.ordersCount} ordered
            </span>
          </div>

          {/* Top-right 3D Spin & Close buttons */}
          <div className="absolute right-5 top-5 z-20 flex items-center gap-2">
            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setSpinCount((c) => c + 1)}
                title="Rotate 3D view"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#d2ad68]/40 bg-[#1a0d0f]/75 px-3 text-[11px] font-medium text-[#ebd094] backdrop-blur-md transition hover:border-[#ebd094] hover:bg-[#3a151b]"
              >
                <Cube weight="duotone" className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Spin 3D</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dish preview"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-[#f6efe5] backdrop-blur-md transition hover:border-[#ebd094] hover:bg-[#3a151b]"
            >
              <X weight="bold" className="h-4 w-4" />
            </button>
          </div>

          {/* Giant layered backdrop typography running behind the 3D food */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { opacity: 0.25 } : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 0.28, scale: 1 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-sans text-[5rem] font-extrabold leading-none tracking-[0.04em] text-[#fdf3e4] uppercase sm:text-[8.2rem] md:text-[10rem]"
          >
            {item.displayWord}
          </motion.div>

          {/* Subtle warm radial rim halo behind the floating dish */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[260px] w-[260px] rounded-full sm:h-[320px] sm:w-[320px]"
            style={{
              background:
                "radial-gradient(circle, rgba(235,208,148,0.28) 0%, rgba(147,34,50,0.12) 48%, transparent 72%)",
              filter: "blur(18px)",
            }}
          />

          {/* Annotated glowing callout pins (matching BURGY reference leader lines) */}
          {item.callouts.map((callout, idx) => {
            const isLeft = callout.side === "left";
            return (
              <motion.div
                key={callout.label}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, x: isLeft ? -22 : 22 }
                }
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.22 + idx * 0.12, ease: EASE_OUT }}
                style={{ top: `${callout.topPercent}%` }}
                className={`pointer-events-none absolute z-20 hidden items-center gap-2.5 md:flex ${
                  isLeft ? "left-6 lg:left-9" : "right-6 flex-row-reverse lg:right-9"
                }`}
              >
                <div className={isLeft ? "text-left" : "text-right"}>
                  <p className="text-xs font-semibold tracking-[0.04em] text-[#fdf6ea]">
                    {callout.label}
                  </p>
                  <p className="text-[10.5px] text-[#ebd094]/85">{callout.detail}</p>
                </div>
                <span className="h-[1px] w-12 bg-gradient-to-r from-[#ebd094]/80 to-[#ebd094]/30 lg:w-20" />
                <span className="relative flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#ebd094] bg-white/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ebd094]" />
                  {!prefersReducedMotion && (
                    <motion.span
                      animate={{ scale: [1, 2.2], opacity: [0.65, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: idx * 0.4 }}
                      className="absolute inset-0 rounded-full border border-[#ebd094]"
                    />
                  )}
                </span>
              </motion.div>
            );
          })}

          {/* Interactive 3D perspective floating food centerpiece */}
          <div
            className="relative z-10 flex flex-col items-center"
            style={{ perspective: "1200px" }}
          >
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: [0, -10, 0],
                      rotateZ: [0, 0.8, 0, -0.8, 0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
              }
              style={
                prefersReducedMotion
                  ? undefined
                  : { rotateX, rotateY, transformStyle: "preserve-3d" }
              }
              className="relative"
            >
              <motion.div
                animate={{ rotateY: spinCount * 360 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-[205px] w-[205px] overflow-hidden rounded-full border-[3px] border-[#ebd094]/65 shadow-[0_28px_55px_-12px_rgba(0,0,0,0.8),0_0_32px_rgba(235,208,148,0.22)] sm:h-[250px] sm:w-[250px]"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  priority
                  sizes="250px"
                  className="scale-[1.06] object-cover"
                />

                {/* Dynamic moving specular light sheen */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    style={{ background: sheenBackground }}
                    className="pointer-events-none absolute inset-0 mix-blend-screen"
                  />
                )}

                {/* Subtle glass rim highlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/25"
                />
              </motion.div>
            </motion.div>

            {/* Pulsing grounded floor shadow beneath the levitating dish */}
            <motion.div
              aria-hidden="true"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scaleX: [1, 0.84, 1], opacity: [0.65, 0.38, 0.65] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
              }
              className="mt-4 h-4 w-44 rounded-full bg-black/70 blur-lg sm:w-52"
            />
          </div>

          <p className="relative z-10 mt-1 text-[10.5px] tracking-[0.2em] text-[#ebd094]/75 uppercase">
            Move cursor to tilt · 3D dish view
          </p>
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
          key="dish-3d-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5"
        >
          <DishDetail3DContent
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
