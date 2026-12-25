"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Bag, CircleNotch, Fire, Minus, Plus } from "@phosphor-icons/react";
import Image from "next/image";
import { GulpDeleteButton } from "@/components/ui/GulpDeleteButton";
import { formatCurrency } from "@/lib/format";
import type { CartItem, OrderRecord } from "@/types/restaurant";
import { OrderProgressTrack } from "./OrderProgressTrack";

interface CartPanelProps {
  mode: "cart" | "add-order";
  cart: CartItem[];
  activeOrder: OrderRecord | null;
  tableNumber: number;
  isSubmitting: boolean;
  onUpdateQty: (menuItemId: string, delta: number) => void;
  onEditItem: (item: CartItem) => void;
  onClearCart: () => void;
  onPlaceOrder: () => void;
  onCancelAddOrder?: () => void;
}

export function CartPanel({
  mode,
  cart,
  activeOrder,
  tableNumber,
  isSubmitting,
  onUpdateQty,
  onEditItem,
  onClearCart,
  onPlaceOrder,
  onCancelAddOrder,
}: CartPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const isAddMode = mode === "add-order" && Boolean(activeOrder);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="flex h-full flex-col">
      {/* Header matching "Your Current Order" in New Order & Add Order references */}
      <div className="flex items-start justify-between gap-2 border-b border-[var(--border-subtle)] px-5 pb-4 pt-5">
        <div>
          <h2 className="font-sans text-[1.45rem] font-semibold leading-tight tracking-[0em] text-[var(--text-primary)]">
            Your Current Order
          </h2>
          <div className="mt-1.5 flex flex-col gap-0.5 text-[12.5px] font-normal leading-relaxed text-[var(--text-muted)]">
            <span>Order ID : {activeOrder ? activeOrder.displayId : "#New"}</span>
            <span>Table : {activeOrder ? activeOrder.tableNumber : tableNumber}</span>
          </div>
        </div>

        {cart.length > 0 && (
          <GulpDeleteButton
            label="Delete"
            size="sm"
            onConfirmDelete={onClearCart}
            className="mt-0.5 shrink-0"
          />
        )}
      </div>

      {/* Scrollable body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {/* In Add Order mode, keep existing confirmed items + live progress visible above */}
        {isAddMode && activeOrder && (
          <div className="space-y-3 border-b border-[var(--border-subtle)] pb-4">
            {activeOrder.items.map((line) => (
              <div key={line.lineId} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    <span className="mr-1.5 text-[var(--accent-price)]">{line.quantity}x</span>
                    {line.name}
                  </span>
                  <span className="text-[10px] capitalize tracking-[0.06em] text-[var(--text-muted)]">
                    {line.stage === "delivered"
                      ? "Delivered"
                      : line.stage === "making"
                        ? "Making"
                        : "Preparing"}
                  </span>
                </div>
                <OrderProgressTrack
                  stage={line.stage}
                  progress={line.progress}
                  compact
                />
              </div>
            ))}
          </div>
        )}

        {/* Draft cart items */}
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-icon)] text-[var(--accent-gold)]">
              <Bag weight="duotone" className="h-6 w-6" />
            </div>
            <p className="mt-4 font-sans text-[1.05rem] font-semibold text-[var(--text-primary)]">
              {isAddMode ? "Select more dishes" : "Your tray is empty"}
            </p>
            <p className="mt-1.5 max-w-[230px] text-[13px] leading-relaxed text-[var(--text-muted)]">
              {isAddMode
                ? "Tap the + button on any dish to append it to your active table order."
                : "Tap any dish on the left to build your midnight feast."}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {cart.map((item) => (
              <motion.div
                key={item.menuItemId}
                layout
                initial={prefersReducedMotion ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, x: -12 }}
                className="flex gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-2.5 hover:border-[var(--border-strong)]"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {item.name}
                      </p>
                      {(item.spiceLevel || item.notes) && (
                        <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-[var(--text-muted)]">
                          {item.spiceLevel && (
                            <span className="inline-flex items-center gap-0.5 text-[var(--accent-gold)]">
                              <Fire weight="duotone" className="h-3 w-3" />
                              {item.spiceLevel}
                            </span>
                          )}
                          {item.notes && <span>· {item.notes}</span>}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="shrink-0 cursor-pointer text-[10px] font-semibold tracking-[0.08em] text-[var(--accent-gold)] uppercase hover:text-[var(--accent-price)]"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--accent-price)] tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </span>

                    <div className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-pill)] p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.menuItemId, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[#932232]/15 hover:text-[var(--accent-price)]"
                      >
                        <Minus weight="bold" className="h-3 w-3" />
                      </button>
                      <span className="min-w-[1.25rem] text-center text-xs font-semibold text-[var(--text-primary)] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.menuItemId, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[#932232]/15 hover:text-[var(--accent-price)]"
                      >
                        <Plus weight="bold" className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Pinned footer actions matching reference screenshots */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-footer)] px-5 py-4">
        {cart.length > 0 && (
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">
              {isAddMode ? "Additional Subtotal" : "Subtotal"}
            </span>
            <span className="font-semibold text-[var(--accent-price)] tabular-nums">
              {formatCurrency(cartSubtotal)}
            </span>
          </div>
        )}

        {isAddMode ? (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancelAddOrder}
              disabled={isSubmitting}
              className="cursor-pointer rounded-xl border border-[#8f2030]/70 bg-transparent px-4 py-3 text-xs font-semibold tracking-[0.08em] text-[var(--accent-outline-text)] uppercase hover:bg-[#932232]/10 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onPlaceOrder}
              disabled={isSubmitting || cart.length === 0}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d2ad68]/40 bg-gradient-to-r from-[#6e1824] to-[#932232] px-4 py-3 text-xs font-semibold tracking-[0.08em] text-[#fdf7ee] uppercase shadow-[0_8px_22px_-8px_rgba(147,34,50,0.7)] hover:from-[#821e2b] hover:to-[#ab2a3c] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isSubmitting && <CircleNotch weight="bold" className="h-3.5 w-3.5 animate-spin" />}
              Place Order
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onPlaceOrder}
            disabled={isSubmitting || cart.length === 0}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] via-[#8f2030] to-[#5f1520] px-5 py-3.5 text-[13px] font-semibold tracking-[0.08em] text-[#fdf7ee] uppercase shadow-[0_10px_28px_-10px_rgba(147,34,50,0.75)] hover:from-[#821e2b] hover:to-[#701925] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <CircleNotch weight="bold" className="h-4 w-4 animate-spin" />}
            Place Order
          </button>
        )}
      </div>
    </div>
  );
}
