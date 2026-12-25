"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BellRinging,
  CheckCircle,
  CookingPot,
  FastForward,
  PlusCircle,
  Receipt,
  Sparkle,
} from "@phosphor-icons/react";
import type { OrderRecord, OrderStage } from "@/types/restaurant";
import { OrderProgressTrack } from "./OrderProgressTrack";

interface OrderStatusPanelProps {
  order: OrderRecord | null;
  isSubmitting: boolean;
  onAddOrder: () => void;
  onShowBill: () => void;
  onAdvanceStage: (stage?: OrderStage) => void;
}

const STAGE_COPY: Record<
  OrderStage,
  { title: string; subtitle: string; icon: typeof CheckCircle }
> = {
  preparing: {
    title: "Preparing Order",
    subtitle: "Chef has received your ticket and is gathering ingredients.",
    icon: CheckCircle,
  },
  making: {
    title: "Making Food",
    subtitle: "Finishing over flame and stoneware in our evening kitchen.",
    icon: CookingPot,
  },
  delivered: {
    title: "Order Delivered",
    subtitle: "Served warm to your table. Bon appétit.",
    icon: BellRinging,
  },
};

export function OrderStatusPanel({
  order,
  isSubmitting,
  onAddOrder,
  onShowBill,
  onAdvanceStage,
}: OrderStatusPanelProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!order) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-icon)] text-[var(--accent-gold)]">
          <BellRinging weight="duotone" className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-sans text-xl font-bold text-[var(--text-primary)]">
          No Active Order
        </h2>
        <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-[var(--text-muted)]">
          Place an order from the menu to watch live progress from preparation to table delivery.
        </p>
        <button
          type="button"
          onClick={onAddOrder}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#d2ad68]/40 bg-gradient-to-r from-[#6e1824] to-[#932232] px-5 py-3 text-xs font-semibold tracking-[0.1em] text-[#fdf7ee] uppercase"
        >
          <PlusCircle weight="duotone" className="h-4 w-4 text-[#ebd094]" />
          Browse Menu
        </button>
      </div>
    );
  }

  // Overall headline stage across order items
  const allDelivered = order.items.every((i) => i.stage === "delivered");
  const anyMaking = order.items.some((i) => i.stage === "making");
  const headlineStage: OrderStage = allDelivered
    ? "delivered"
    : anyMaking
      ? "making"
      : "preparing";
  const StageMeta = STAGE_COPY[headlineStage];
  const StageIcon = StageMeta.icon;

  return (
    <div className="flex h-full flex-col">
      {/* Header matching "View Order Status" reference */}
      <div className="border-b border-[var(--border-subtle)] px-5 pb-4 pt-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-sans text-[1.45rem] font-semibold leading-tight tracking-[0em] text-[var(--text-primary)]">
              Your Order Status
            </h2>
            <div className="mt-1.5 flex flex-col gap-0.5 text-[12.5px] font-normal leading-relaxed text-[var(--text-muted)]">
              <span>Order ID : {order.displayId}</span>
              <span>Table : {order.tableNumber}</span>
            </div>
          </div>
          {!allDelivered && (
            <button
              type="button"
              onClick={() => onAdvanceStage()}
              title="Advance stage manually"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface-pill)] px-2.5 py-1 text-[10px] font-medium text-[var(--accent-price)] hover:bg-[var(--surface-hover)]"
            >
              <FastForward weight="duotone" className="h-3 w-3" />
              Next
            </button>
          )}
        </div>

        {/* Animated cinematic stage banner */}
        <motion.div
          key={headlineStage}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--border-strong)] p-3"
          style={{ background: "var(--surface-banner)" }}
        >
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d2ad68]/50 bg-[#5c141e] text-[#ebd094]">
            <StageIcon weight="duotone" className="h-5 w-5" />
            {!allDelivered && !prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.45], opacity: [0.55, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                className="absolute inset-0 rounded-full border border-[#932232]"
              />
            )}
          </div>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.06em] text-[var(--accent-price)] uppercase">
              {StageMeta.title}
              {allDelivered && <Sparkle weight="fill" className="h-3.5 w-3.5" />}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
              {StageMeta.subtitle}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Per-item live animated progress trackers matching screenshot */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        {order.items.map((line, index) => (
          <motion.div
            key={line.lineId}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-3.5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                <span className="mr-2 font-semibold text-[var(--accent-price)]">
                  {line.quantity}x
                </span>
                {line.name}
              </p>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-medium capitalize"
                style={{
                  backgroundColor:
                    line.stage === "delivered"
                      ? "var(--badge-delivered-bg)"
                      : line.stage === "making"
                        ? "var(--badge-making-bg)"
                        : "var(--badge-prep-bg)",
                  color:
                    line.stage === "delivered"
                      ? "var(--badge-delivered-text)"
                      : line.stage === "making"
                        ? "var(--badge-making-text)"
                        : "var(--badge-prep-text)",
                }}
              >
                {line.stage === "making" ? "Making Food" : line.stage}
              </span>
            </div>

            <OrderProgressTrack stage={line.stage} progress={line.progress} />
          </motion.div>
        ))}
      </div>

      {/* Bottom split buttons matching reference: "Add Order" | "Show Bill" */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-footer)] px-5 py-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onAddOrder}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#932232]/80 bg-transparent px-4 py-3 text-xs font-semibold tracking-[0.08em] text-[var(--accent-outline-text)] uppercase hover:bg-[#932232]/10"
          >
            <PlusCircle weight="duotone" className="h-3.5 w-3.5" />
            Add Order
          </button>
          <button
            type="button"
            onClick={onShowBill}
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] to-[#932232] px-4 py-3 text-xs font-semibold tracking-[0.08em] text-[#fdf7ee] uppercase shadow-[0_8px_22px_-8px_rgba(147,34,50,0.75)] hover:from-[#821e2b] hover:to-[#ab2a3c] disabled:opacity-50"
          >
            <Receipt weight="duotone" className="h-3.5 w-3.5" />
            Show Bill
          </button>
        </div>
      </div>
    </div>
  );
}
