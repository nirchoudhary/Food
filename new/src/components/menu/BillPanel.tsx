"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  QrCode,
  Receipt,
  Storefront,
} from "@phosphor-icons/react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import type { BillSummary, PaymentMethod } from "@/types/restaurant";

interface BillPanelProps {
  bill: BillSummary | null;
  isSubmitting: boolean;
  onBackToStatus: () => void;
  onPay: (method: PaymentMethod) => void;
  onStartNewOrder: () => void;
}

const METHODS: Array<{
  id: PaymentMethod;
  label: string;
  icon: typeof CreditCard;
}> = [
  { id: "UPI", label: "UPI", icon: QrCode },
  { id: "Card", label: "Card", icon: CreditCard },
  { id: "Counter", label: "Counter", icon: Storefront },
];

export function BillPanel({
  bill,
  onBackToStatus,
  onStartNewOrder,
}: BillPanelProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!bill) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-icon)] text-[var(--accent-gold)]">
          <Receipt weight="duotone" className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-sans text-xl font-bold text-[var(--text-primary)]">
          No Bill Yet
        </h2>
        <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-[var(--text-muted)]">
          Place an order first and your itemized statement will appear here automatically.
        </p>
        <button
          type="button"
          onClick={onBackToStatus}
          className="mt-6 cursor-pointer rounded-xl border border-[var(--border-strong)] bg-[var(--surface-pill)] px-5 py-2.5 text-xs font-semibold tracking-[0.08em] text-[var(--accent-price)] uppercase hover:bg-[var(--surface-hover)]"
        >
          Back to Order
        </button>
      </div>
    );
  }

  const isPaid = bill.paymentStatus === "paid";

  return (
    <div className="flex h-full flex-col">
      {/* Header matching "View Bill" reference */}
      <div className="flex items-start justify-between border-b border-[var(--border-subtle)] px-5 pb-4 pt-5">
        <div>
          <h2 className="font-sans text-[1.45rem] font-semibold leading-tight tracking-[0em] text-[var(--text-primary)]">
            Your Bill
          </h2>
          <div className="mt-1.5 flex flex-col gap-0.5 text-[12.5px] font-normal leading-relaxed text-[var(--text-muted)]">
            <span>Order ID : {bill.displayId}</span>
            <span>Table : {bill.tableNumber}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onBackToStatus}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-pill)] px-3 py-1.5 text-[10px] font-medium tracking-[0.08em] text-[var(--text-secondary)] uppercase hover:border-[var(--border-strong)] hover:text-[var(--accent-price)]"
        >
          <ArrowLeft className="h-3 w-3" />
          Status
        </button>
      </div>

      {/* Itemized list */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {isPaid ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center rounded-2xl border border-[var(--border-strong)] px-5 py-8 text-center"
            style={{ background: "var(--surface-paid-card)" }}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d2ad68]/60 bg-[#5c141e] text-[#ebd094] shadow-[0_0_28px_rgba(210,173,104,0.28)]">
              <CheckCircle weight="duotone" className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-sans text-xl font-bold text-[var(--text-primary)]">
              Payment Received
            </h3>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Thank you for dining at The Nocturne. Paid via{" "}
              <span className="font-medium text-[var(--accent-price)]">
                {bill.paymentMethod ?? "Card"}
              </span>
              .
            </p>
            <div className="mt-5 w-full space-y-2 border-t border-[var(--border-subtle)] pt-4 text-xs">
              {bill.items.map((item) => (
                <div
                  key={item.lineId}
                  className="flex items-center justify-between text-[var(--text-secondary)]"
                >
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span className="tabular-nums">{formatCurrency(item.lineTotal)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-sm font-bold text-[var(--accent-price)]">
                <span>Total Paid</span>
                <span className="tabular-nums">{formatCurrency(bill.total)}</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {bill.items.map((item) => (
              <div
                key={item.lineId}
                className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5 text-sm"
              >
                <div className="min-w-0">
                  <span className="mr-2 font-semibold text-[var(--accent-price)]">
                    {item.quantity}x
                  </span>
                  <span className="text-[var(--text-primary)]">{item.name}</span>
                </div>
                <span className="shrink-0 font-medium text-[var(--text-secondary)] tabular-nums">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pinned totals + Continue to Payment matching screenshot */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-footer)] px-5 py-4">
        {isPaid ? (
          <button
            type="button"
            onClick={onStartNewOrder}
            className="w-full cursor-pointer rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] to-[#932232] px-5 py-3.5 text-xs font-semibold tracking-[0.12em] text-[#fdf7ee] uppercase hover:from-[#821e2b] hover:to-[#ab2a3c]"
          >
            Start New Order
          </button>
        ) : (
          <>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(bill.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>Service Charge ({Math.round(bill.serviceChargeRate * 100)}%)</span>
                <span className="tabular-nums">{formatCurrency(bill.serviceCharge)}</span>
              </div>
              <div className="flex items-center justify-between text-[var(--text-muted)]">
                <span>Tax ({Math.round(bill.taxRate * 100)}%)</span>
                <span className="tabular-nums">{formatCurrency(bill.tax)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                <span className="font-sans text-base font-bold text-[var(--text-primary)]">
                  Total
                </span>
                <span className="text-lg font-bold text-[var(--accent-price)] tabular-nums">
                  {formatCurrency(bill.total)}
                </span>
              </div>
            </div>

            {/* Supported payment methods preview */}
            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {METHODS.map(({ id, label, icon: Icon }) => (
                <div
                  key={id}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-pill)] py-2 text-[10.5px] font-medium text-[var(--text-secondary)]"
                >
                  <Icon weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  {label}
                </div>
              ))}
            </div>

            <Link
              href="/payment"
              className="mt-3.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] via-[#8f2030] to-[#5f1520] px-5 py-3.5 text-xs font-semibold tracking-[0.12em] text-[#fdf7ee] uppercase shadow-[0_10px_28px_-10px_rgba(147,34,50,0.8)] hover:from-[#821e2b] hover:to-[#701925]"
            >
              Continue to Payment
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
