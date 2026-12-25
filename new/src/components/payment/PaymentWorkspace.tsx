"use client";

import {
  ArrowLeft,
  Check,
  CheckCircle,
  CircleNotch,
  Copy,
  CreditCard,
  Info,
  Moon,
  QrCode,
  Receipt,
  ShieldCheck,
  Storefront,
  Sun,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useOrder } from "@/context/OrderContext";
import { useTheme } from "@/context/ThemeContext";
import { formatCurrency } from "@/lib/format";
import type { PaymentMethod } from "@/types/restaurant";

const UPI_HANDLE = "taj.dining@upi";

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: typeof QrCode;
}> = [
  {
    id: "UPI",
    title: "UPI",
    subtitle: "GPay, PhonePe, Paytm or any UPI app",
    icon: QrCode,
  },
  {
    id: "Card",
    title: "Card",
    subtitle: "Credit or debit card checkout",
    icon: CreditCard,
  },
  {
    id: "Counter",
    title: "Counter",
    subtitle: "Pay cash or card at the reception desk",
    icon: Storefront,
  },
];

function DemoQrPattern() {
  // Crisp decorative QR-style grid (clearly labeled Demo Preview — not a live payment QR)
  const cells = [
    1,1,1,1,1,0,1,0,1,1,1,1,1,
    1,0,0,0,1,0,0,1,1,0,0,0,1,
    1,0,1,0,1,0,1,0,1,0,1,0,1,
    1,0,0,0,1,0,1,1,1,0,0,0,1,
    1,1,1,1,1,0,1,0,1,1,1,1,1,
    0,0,0,0,0,0,1,0,0,0,0,0,0,
    1,0,1,1,0,1,1,1,0,1,0,1,1,
    0,1,0,0,1,0,0,1,1,0,1,0,0,
    1,1,1,1,1,0,1,0,1,1,0,1,0,
    1,0,0,0,1,0,0,1,0,1,1,0,1,
    1,0,1,0,1,0,1,1,1,0,1,1,0,
    1,0,0,0,1,0,0,0,1,1,0,0,1,
    1,1,1,1,1,0,1,1,0,1,0,1,1,
  ];
  return (
    <div
      aria-label="Demo UPI QR code placeholder"
      className="grid h-36 w-36 grid-cols-[repeat(13,minmax(0,1fr))] gap-[2px] rounded-xl border border-[#d2ad68]/35 bg-white p-2.5 shadow-sm"
    >
      {cells.map((on, i) => (
        <span
          key={i}
          className={on ? "rounded-[1px] bg-[#1a120f]" : "bg-transparent"}
        />
      ))}
    </div>
  );
}

export function PaymentWorkspace() {
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const {
    activeOrder,
    bill,
    loadBill,
    payActiveOrder,
    isSubmitting,
    error,
    clearError,
    startNewOrder,
  } = useOrder();

  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [copied, setCopied] = useState(false);
  const [upiId, setUpiId] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Ensure itemized bill is loaded when entering /payment directly
  useEffect(() => {
    if (activeOrder && (!bill || bill.orderId !== activeOrder.id)) {
      void loadBill(activeOrder.id);
    }
  }, [activeOrder, bill, loadBill]);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(UPI_HANDLE).catch(() => {
      // Fallback ignored if clipboard blocked
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const formatCardNumber = (val: string) =>
    val
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handleConfirm = async () => {
    if (!activeOrder) return;
    await payActiveOrder(method);
  };

  const isPaid = bill?.paymentStatus === "paid";

  return (
    <div
      data-theme={theme}
      className="nocturne-theme-root min-h-screen bg-[var(--surface-page)] text-[var(--text-primary)]"
    >
      {/* Subtle ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 38% at 8% 0%, var(--glow-top) 0%, transparent 65%), radial-gradient(ellipse 45% 35% at 92% 95%, var(--glow-bottom) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1120px] px-5 py-6 sm:px-8 sm:py-8">
        {/* Clean minimal top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center gap-4">
            <Link
              href="/bill"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-pill)] px-3.5 py-2 text-xs font-medium tracking-[0.06em] text-[var(--text-secondary)] uppercase hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft weight="bold" className="h-3.5 w-3.5" />
              Back to Bill
            </Link>
            <div className="hidden h-5 w-px bg-[var(--border-subtle)] sm:block" />
            <span className="font-serif text-lg tracking-[0.24em] text-[var(--text-primary)] uppercase sm:text-xl">
              TAJ
            </span>
          </div>

          <div className="flex items-center gap-3">
            {bill && (
              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-pill)] px-3.5 py-1.5 text-[11.5px] font-medium text-[var(--text-muted)]">
                Order {bill.displayId} · Table {bill.tableNumber}
              </span>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-pill)] text-[var(--accent-gold)] hover:bg-[var(--surface-hover)]"
            >
              {isLight ? (
                <Sun weight="fill" className="h-4 w-4" />
              ) : (
                <Moon weight="fill" className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Page title */}
        <div className="mt-7 mb-7">
          <p className="text-[11px] font-medium tracking-[0.26em] text-[var(--accent-gold)] uppercase">
            Secure Checkout · Demo Mode
          </p>
          <h1 className="mt-2 font-sans text-2xl font-semibold tracking-[-0.015em] text-[var(--text-primary)] sm:text-3xl">
            Complete Your Payment
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[var(--text-muted)]">
            Choose UPI, Card, or Counter below and follow the instructions to finish your order.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#932232]/50 bg-[#3a1117] px-4 py-3 text-xs text-[#f6c7cd]">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="cursor-pointer font-semibold tracking-[0.06em] text-[#ebd094] uppercase"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Empty state when visiting /payment with no active order */}
        {!activeOrder || !bill ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-icon)] text-[var(--accent-gold)]">
              <Receipt weight="duotone" className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-sans text-xl font-semibold text-[var(--text-primary)]">
              No Order Ready for Payment
            </h2>
            <p className="mt-2 max-w-sm text-[13.5px] leading-relaxed text-[var(--text-muted)]">
              Place an order from the menu first and your itemized payment window will open here.
            </p>
            <Link
              href="/menu"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] to-[#932232] px-6 py-3 text-xs font-semibold tracking-[0.1em] text-[#fdf7ee] uppercase"
            >
              Open Menu
            </Link>
          </div>
        ) : isPaid ? (
          /* Clean Receipt Confirmation View */
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-xl rounded-2xl border border-[var(--border-strong)] p-7 text-center sm:p-9"
            style={{
              background: "var(--surface-panel)",
              boxShadow: "var(--shadow-panel)",
            }}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#d2ad68]/60 bg-[#5c141e] text-[#ebd094] shadow-[0_0_28px_rgba(210,173,104,0.28)]">
              <CheckCircle weight="duotone" className="h-8 w-8" />
            </div>
            <h2 className="mt-5 font-sans text-2xl font-semibold text-[var(--text-primary)]">
              {bill.paymentMethod === "Counter"
                ? "Counter Payment Selected"
                : "Payment Completed"}
            </h2>
            <p className="mt-2 text-[13.5px] text-[var(--text-muted)]">
              {bill.paymentMethod === "Counter"
                ? `Please show Order ${bill.displayId} at the reception counter to settle your bill.`
                : `Thank you for dining with TAJ. Your demo receipt via ${bill.paymentMethod ?? "UPI"} is recorded.`}
            </p>

            <div className="mt-6 space-y-2.5 border-t border-b border-[var(--border-subtle)] py-5 text-left text-[13px]">
              {bill.items.map((item) => (
                <div
                  key={item.lineId}
                  className="flex items-center justify-between text-[var(--text-secondary)]"
                >
                  <span>
                    <span className="mr-2 font-semibold text-[var(--accent-price)]">
                      {item.quantity}x
                    </span>
                    {item.name}
                  </span>
                  <span className="tabular-nums">{formatCurrency(item.lineTotal)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm font-semibold text-[var(--text-primary)]">
                <span>Total ({bill.paymentMethod})</span>
                <span className="text-lg font-bold text-[var(--accent-price)] tabular-nums">
                  {formatCurrency(bill.total)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/orders"
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-pill)] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-[var(--text-primary)] uppercase hover:bg-[var(--surface-hover)]"
              >
                Track Order
              </Link>
              <Link
                href="/menu"
                onClick={startNewOrder}
                className="rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] to-[#932232] px-6 py-3 text-xs font-semibold tracking-[0.08em] text-[#fdf7ee] uppercase"
              >
                Start New Order
              </Link>
            </div>
          </motion.div>
        ) : (
          /* Two-Column Lean Payment Window */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left: Method selector + clear instructions */}
            <div className="space-y-5 lg:col-span-7">
              {/* Payment method cards */}
              <div
                role="radiogroup"
                aria-label="Payment method"
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                {PAYMENT_OPTIONS.map(({ id, title, subtitle, icon: Icon }) => {
                  const active = method === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setMethod(id)}
                      className={`flex cursor-pointer flex-col items-start rounded-2xl border p-4 text-left ${
                        active
                          ? "border-[#932232] bg-[var(--qty-bg)] shadow-[0_10px_24px_-14px_rgba(147,34,50,0.45)]"
                          : "border-[var(--border-subtle)] bg-[var(--surface-panel)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                            active
                              ? "border-[#d2ad68]/55 bg-[#6e1824] text-[#ebd094]"
                              : "border-[var(--border-subtle)] bg-[var(--surface-pill)] text-[var(--accent-gold)]"
                          }`}
                        >
                          <Icon weight="duotone" className="h-5 w-5" />
                        </span>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            active
                              ? "border-[#932232] bg-[#932232] shadow-[inset_0_0_0_3px_var(--qty-bg)]"
                              : "border-[var(--border-strong)]"
                          }`}
                        />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                        {title}
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-snug text-[var(--text-muted)]">
                        {subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active method instructions panel */}
              <div
                className="rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6"
                style={{
                  background: "var(--surface-panel)",
                  boxShadow: "var(--shadow-panel)",
                }}
              >
                <AnimatePresence mode="wait">
                  {method === "UPI" && (
                    <motion.div
                      key="upi-panel"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.24 }}
                      className="space-y-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-base font-semibold text-[var(--text-primary)]">
                            Pay with UPI
                          </h2>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            Scan the preview QR or copy the UPI ID below.
                          </p>
                        </div>
                        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-pill)] px-2.5 py-1 text-[10px] font-medium tracking-[0.06em] text-[var(--accent-gold)] uppercase">
                          Demo QR
                        </span>
                      </div>

                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <DemoQrPattern />
                        <ol className="space-y-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                          <li className="flex gap-2.5">
                            <span className="font-semibold text-[var(--accent-price)]">1.</span>
                            Open Google Pay, PhonePe, Paytm, or any UPI app.
                          </li>
                          <li className="flex gap-2.5">
                            <span className="font-semibold text-[var(--accent-price)]">2.</span>
                            Scan the QR code or transfer{" "}
                            <strong className="text-[var(--text-primary)] tabular-nums">
                              {formatCurrency(bill.total)}
                            </strong>{" "}
                            to our UPI ID.
                          </li>
                          <li className="flex gap-2.5">
                            <span className="font-semibold text-[var(--accent-price)]">3.</span>
                            Tap <strong>Confirm Payment</strong> once done.
                          </li>
                        </ol>
                      </div>

                      <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] px-3.5 py-2.5">
                          <div className="min-w-0">
                            <p className="text-[10px] tracking-[0.1em] text-[var(--text-muted)] uppercase">
                              Restaurant UPI ID
                            </p>
                            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                              {UPI_HANDLE}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyUpi}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-pill)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--accent-price)] hover:bg-[var(--surface-hover)]"
                          >
                            {copied ? (
                              <>
                                <Check weight="bold" className="h-3.5 w-3.5" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy weight="duotone" className="h-3.5 w-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>

                        <label className="block">
                          <span className="sr-only">Your UPI ID (optional)</span>
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="Your UPI ID (optional)"
                            className="h-full w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
                          />
                        </label>
                      </div>
                    </motion.div>
                  )}

                  {method === "Card" && (
                    <motion.div
                      key="card-panel"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.24 }}
                      className="space-y-4"
                    >
                      <div>
                        <h2 className="text-base font-semibold text-[var(--text-primary)]">
                          Pay with Card
                        </h2>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          Enter demo card details below — no real card is charged.
                        </p>
                      </div>

                      <div className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-row)] p-3 text-xs text-[var(--text-secondary)]">
                        <Info weight="duotone" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
                        <span>
                          Preview checkout only. Please do not enter real credit or debit card numbers.
                        </span>
                      </div>

                      <div className="space-y-3.5 pt-1">
                        <label className="block">
                          <span className="mb-1.5 block text-[11px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                            Cardholder Name
                          </span>
                          <input
                            type="text"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            placeholder="Aarav Mehta"
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
                          />
                        </label>

                        <label className="block">
                          <span className="mb-1.5 block text-[11px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                            Card Number
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            placeholder="4242 4242 4242 4242"
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] tabular-nums focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-3.5">
                          <label className="block">
                            <span className="mb-1.5 block text-[11px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                              Expiry (MM/YY)
                            </span>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                              placeholder="08/29"
                              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] tabular-nums focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
                            />
                          </label>

                          <label className="block">
                            <span className="mb-1.5 block text-[11px] font-medium tracking-[0.08em] text-[var(--text-muted)] uppercase">
                              CVV
                            </span>
                            <input
                              type="password"
                              inputMode="numeric"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) =>
                                setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                              }
                              placeholder="123"
                              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] tabular-nums focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
                            />
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {method === "Counter" && (
                    <motion.div
                      key="counter-panel"
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.24 }}
                      className="space-y-5"
                    >
                      <div>
                        <h2 className="text-base font-semibold text-[var(--text-primary)]">
                          Pay at the Counter
                        </h2>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                          Settle conveniently at the dining room reception desk.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-row)] px-4 py-3.5">
                        <div>
                          <p className="text-[10.5px] tracking-[0.16em] text-[var(--text-muted)] uppercase">
                            Present at Counter
                          </p>
                          <p className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                            Order {bill.displayId} · Table {bill.tableNumber}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-[var(--accent-price)] tabular-nums">
                          {formatCurrency(bill.total)}
                        </span>
                      </div>

                      <ol className="space-y-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                        <li className="flex gap-2.5">
                          <span className="font-semibold text-[var(--accent-price)]">1.</span>
                          Tap <strong>Confirm Pay at Counter</strong> to reserve this billing method.
                        </li>
                        <li className="flex gap-2.5">
                          <span className="font-semibold text-[var(--accent-price)]">2.</span>
                          Visit the front counter whenever you are ready to leave and share Order{" "}
                          <strong className="text-[var(--text-primary)]">{bill.displayId}</strong>.
                        </li>
                        <li className="flex gap-2.5">
                          <span className="font-semibold text-[var(--accent-price)]">3.</span>
                          Pay with cash, debit/credit card, or tap-to-pay directly with our team.
                        </li>
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Lean Order Summary + Confirm Payment */}
            <aside className="lg:col-span-5">
              <div
                className="flex flex-col rounded-2xl border border-[var(--border-subtle)] p-5 sm:p-6 lg:sticky lg:top-6"
                style={{
                  background: "var(--surface-panel)",
                  boxShadow: "var(--shadow-panel)",
                }}
              >
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Order Summary
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Order {bill.displayId} · Table {bill.tableNumber}
                </p>

                <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto border-t border-b border-[var(--border-subtle)] py-4 text-[13px]">
                  {bill.items.map((item) => (
                    <div
                      key={item.lineId}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-[var(--text-secondary)]">
                        <span className="mr-2 font-semibold text-[var(--accent-price)]">
                          {item.quantity}x
                        </span>
                        {item.name}
                      </span>
                      <span className="shrink-0 font-medium text-[var(--text-primary)] tabular-nums">
                        {formatCurrency(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-2 text-[13px]">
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
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                    <span className="text-base font-semibold text-[var(--text-primary)]">
                      Total Due
                    </span>
                    <span className="text-xl font-bold text-[var(--accent-price)] tabular-nums">
                      {formatCurrency(bill.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleConfirm()}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] via-[#8f2030] to-[#5f1520] px-5 py-3.5 text-xs font-semibold tracking-[0.1em] text-[#fdf7ee] uppercase shadow-[0_10px_28px_-10px_rgba(147,34,50,0.8)] hover:from-[#821e2b] hover:to-[#701925] disabled:opacity-55"
                >
                  {isSubmitting && (
                    <CircleNotch weight="bold" className="h-4 w-4 animate-spin" />
                  )}
                  {method === "Counter"
                    ? `Confirm Pay at Counter · ${formatCurrency(bill.total)}`
                    : `Confirm ${method} Payment · ${formatCurrency(bill.total)}`}
                </button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <ShieldCheck weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  Simulated local payment · Instant receipt preview
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
