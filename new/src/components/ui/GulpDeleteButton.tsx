"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export interface GulpDeleteButtonProps {
  label?: string;
  undoLabel?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  /** Duration of the undo ring countdown after letters are gulped (ms) */
  undoDurationMs?: number;
  /** Fired once the gulp animation & undo window complete */
  onConfirmDelete: () => void;
  /** Optional callback fired when user clicks Undo */
  onUndo?: () => void;
  className?: string;
}

type ButtonPhase = "idle" | "gulping" | "undo";

const GULP_LETTER_DURATION = 580;

export function GulpDeleteButton({
  label = "Delete",
  undoLabel = "Undo",
  disabled = false,
  size = "md",
  undoDurationMs = 2800,
  onConfirmDelete,
  onUndo,
  className = "",
}: GulpDeleteButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<ButtonPhase>("idle");
  const gulpTimerRef = useRef<number | null>(null);
  const confirmTimerRef = useRef<number | null>(null);

  const letters = Array.from(label);
  const isSm = size === "sm";

  const clearTimers = () => {
    if (gulpTimerRef.current !== null) {
      window.clearTimeout(gulpTimerRef.current);
      gulpTimerRef.current = null;
    }
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleDeleteClick = () => {
    if (disabled || phase !== "idle") return;

    if (prefersReducedMotion) {
      onConfirmDelete();
      return;
    }

    setPhase("gulping");
    const totalGulpMs = GULP_LETTER_DURATION + letters.length * 55;

    gulpTimerRef.current = window.setTimeout(() => {
      setPhase("undo");
      confirmTimerRef.current = window.setTimeout(() => {
        setPhase("idle");
        onConfirmDelete();
      }, undoDurationMs);
    }, totalGulpMs);
  };

  const handleUndoClick = () => {
    clearTimers();
    setPhase("idle");
    onUndo?.();
  };

  // Ring geometry for Undo countdown
  const ringSize = isSm ? 18 : 22;
  const ringStroke = isSm ? 2.2 : 2.5;
  const radius = (ringSize - ringStroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <motion.button
      type="button"
      disabled={disabled && phase === "idle"}
      onClick={phase === "undo" ? handleUndoClick : handleDeleteClick}
      whileHover={
        prefersReducedMotion || disabled ? undefined : { scale: 1.03, y: -1 }
      }
      whileTap={
        prefersReducedMotion || disabled ? undefined : { scale: 0.96 }
      }
      aria-label={phase === "undo" ? "Undo delete" : label}
      className={`group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full font-semibold text-[#fff9f2] select-none disabled:cursor-not-allowed disabled:opacity-45 ${
        isSm ? "h-9 px-4 text-xs gap-2" : "h-11 px-6 text-sm gap-2.5"
      } ${className}`}
      style={{
        background:
          "linear-gradient(145deg, #b0283d 0%, #861b2c 48%, #4d0d17 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,224,200,0.28), inset 0 -2px 6px rgba(34,4,9,0.45), 0 10px 24px -8px rgba(134,27,44,0.72), 0 0 0 1px rgba(210,173,104,0.28)",
      }}
    >
      {/* Subtle glossy top reflection matching reference pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-[1px] h-[45%] rounded-full bg-gradient-to-b from-white/22 to-transparent"
      />

      <AnimatePresence mode="wait" initial={false}>
        {phase === "undo" ? (
          <motion.span
            key="undo-state"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 inline-flex items-center gap-2"
          >
            {/* Sealing SVG countdown ring */}
            <svg
              width={ringSize}
              height={ringSize}
              viewBox={`0 0 ${ringSize} ${ringSize}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="rgba(255,244,230,0.24)"
                strokeWidth={ringStroke}
              />
              <motion.circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                fill="none"
                stroke="#ebd094"
                strokeWidth={ringStroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: 0 }}
                animate={{ strokeDashoffset: circumference }}
                transition={{ duration: undoDurationMs / 1000, ease: "linear" }}
              />
            </svg>
            <span className="tracking-[0.04em] text-[#fdf6ea]">{undoLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="delete-state"
            className="relative z-10 inline-flex items-center gap-2"
          >
            {/* Custom SVG Trash Bin with hinged lid & gulp wobble */}
            <motion.svg
              width={isSm ? 16 : 20}
              height={isSm ? 16 : 20}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              animate={
                phase === "gulping"
                  ? {
                      scaleY: [1, 1.12, 0.86, 1.08, 0.92, 1],
                      scaleX: [1, 0.92, 1.14, 0.94, 1.08, 1],
                      rotate: [0, -6, 4, -4, 2, 0],
                    }
                  : { scaleY: 1, scaleX: 1, rotate: 0 }
              }
              transition={{
                duration: phase === "gulping" ? 0.85 : 0.25,
                ease: "easeInOut",
              }}
              className="shrink-0 overflow-visible"
              aria-hidden="true"
            >
              {/* Hinged Trash Lid */}
              <motion.g
                style={{ transformOrigin: "4px 6.5px" }}
                animate={
                  phase === "gulping"
                    ? {
                        rotate: [0, -52, -46, -54, -42, 0],
                        y: [0, -1.5, -1, -1.5, -0.5, 0],
                      }
                    : { rotate: 0, y: 0 }
                }
                transition={{
                  duration: phase === "gulping" ? 0.88 : 0.25,
                  times: phase === "gulping" ? [0, 0.14, 0.45, 0.65, 0.82, 1] : undefined,
                  ease: "easeInOut",
                }}
              >
                <path d="M4 6.5h16" />
                <path d="M9.5 6.5V4.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v1.7" />
              </motion.g>

              {/* Trash Can Body */}
              <path d="M6.5 8.5l1 10.6c.1.8.8 1.4 1.6 1.4h5.8c.8 0 1.5-.6 1.6-1.4l1-10.6" />
              <path d="M10.2 12v4.5" />
              <path d="M13.8 12v4.5" />
            </motion.svg>

            {/* Label split into letters so the bin eats each letter one by one */}
            <span className="relative inline-flex items-center tracking-[0.02em]">
              {letters.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  animate={
                    phase === "gulping"
                      ? {
                          x: [0, -10 - idx * 8],
                          y: [0, -9, 3],
                          scale: [1, 0.8, 0.1],
                          rotate: [0, -28 - idx * 6],
                          opacity: [1, 0.9, 0],
                        }
                      : { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
                  }
                  transition={{
                    duration: phase === "gulping" ? 0.44 : 0.22,
                    delay: phase === "gulping" ? 0.08 + idx * 0.055 : 0,
                    ease: [0.55, 0, 1, 0.45],
                  }}
                  className="inline-block whitespace-pre"
                >
                  {char}
                </motion.span>
              ))}
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
