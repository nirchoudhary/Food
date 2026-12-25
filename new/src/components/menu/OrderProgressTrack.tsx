"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BellRinging, Check, CookingPot } from "@phosphor-icons/react";
import type { OrderStage } from "@/types/restaurant";

interface OrderProgressTrackProps {
  stage: OrderStage;
  progress: number;
  compact?: boolean;
}

const STEPS: Array<{
  key: OrderStage;
  label: string;
  icon: typeof Check;
}> = [
  { key: "preparing", label: "Preparing", icon: Check },
  { key: "making", label: "Making Food", icon: CookingPot },
  { key: "delivered", label: "Delivered", icon: BellRinging },
];

export function OrderProgressTrack({
  stage,
  progress,
  compact = false,
}: OrderProgressTrackProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageIndex = stage === "preparing" ? 0 : stage === "making" ? 1 : 2;
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div className="w-full">
      <div className="relative flex items-center justify-between">
        {/* Background dotted rail matching reference screenshot */}
        <div
          aria-hidden="true"
          className="absolute left-3.5 right-3.5 top-1/2 -translate-y-1/2 border-t-2 border-dotted border-[var(--track-rail)]"
        />

        {/* Animated active fill rail */}
        <motion.div
          aria-hidden="true"
          initial={{ width: "0%" }}
          animate={{ width: `calc(${clamped}% * 0.9)` }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
          }
          className="absolute left-3.5 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-gradient-to-r from-[#932232] via-[#c7933e] to-[#ebd094] shadow-[0_0_10px_rgba(210,173,104,0.45)]"
        />

        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx < stageIndex || (idx === 2 && stage === "delivered");
          const isCurrent = idx === stageIndex && stage !== "delivered";

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center">
              <motion.div
                initial={false}
                animate={
                  isCurrent && !prefersReducedMotion
                    ? {
                        scale: [1, 1.12, 1],
                        boxShadow: [
                          "0 0 0 0 rgba(147,34,50,0.4)",
                          "0 0 0 7px rgba(147,34,50,0)",
                          "0 0 0 0 rgba(147,34,50,0)",
                        ],
                      }
                    : { scale: 1 }
                }
                transition={
                  isCurrent && !prefersReducedMotion
                    ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.3 }
                }
                className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                  isCompleted
                    ? "border-[#d2ad68]/80 bg-gradient-to-br from-[#8e1f2f] to-[#5a121c] text-[#fdf7ee]"
                    : isCurrent
                      ? "border-[#932232] bg-[var(--qty-bg)] text-[var(--accent-price)]"
                      : "border-[var(--track-idle-border)] bg-[var(--track-idle-bg)] text-[var(--track-idle-text)]"
                }`}
              >
                <Icon weight={step.key === "preparing" ? "bold" : "duotone"} className="h-3.5 w-3.5" />
              </motion.div>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="mt-1.5 flex items-center justify-between text-[10px] tracking-[0.04em]">
          {STEPS.map((step, idx) => {
            const active = idx <= stageIndex;
            return (
              <span
                key={step.key}
                className={
                  idx === stageIndex
                    ? "font-semibold text-[var(--accent-price)]"
                    : active
                      ? "text-[var(--text-secondary)]"
                      : "text-[var(--text-faint)]"
                }
              >
                {step.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
