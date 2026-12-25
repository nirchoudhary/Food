"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useOrder } from "@/context/OrderContext";
import { RESTAURANT_INFO } from "@/data/menuData";
import type { CartItem } from "@/types/restaurant";
import { BillPanel } from "./BillPanel";
import { CartPanel } from "./CartPanel";
import { OrderStatusPanel } from "./OrderStatusPanel";

// Lazy-load item edit modal bundle only when user clicks Edit
const DishEditModal = dynamic(
  () => import("./DishEditModal").then((m) => m.DishEditModal),
  { ssr: false }
);

export function OrderSidebar() {
  const prefersReducedMotion = useReducedMotion();
  const {
    cart,
    activeOrder,
    bill,
    sidebarMode,
    setSidebarMode,
    isSubmitting,
    error,
    clearError,
    updateCartQty,
    updateCartItemDetails,
    removeFromCart,
    clearCart,
    placeOrder,
    addMoreToActiveOrder,
    advanceOrder,
    loadBill,
    payActiveOrder,
    startNewOrder,
  } = useOrder();

  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  const handlePlace = async () => {
    if (sidebarMode === "add-order" && activeOrder) {
      await addMoreToActiveOrder();
    } else {
      await placeOrder();
    }
  };

  return (
    <>
      <aside
        aria-label="Order panel"
        className="flex h-full min-h-[540px] flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]"
        style={{
          background: "var(--surface-panel)",
          boxShadow: "var(--shadow-panel)",
        }}
      >
        {error && (
          <div className="flex items-center justify-between gap-2 border-b border-[#932232]/50 bg-[#3a1117] px-4 py-2.5 text-xs text-[#f6c7cd]">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="cursor-pointer text-[10px] font-semibold uppercase text-[#ebd094]"
            >
              Dismiss
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={sidebarMode}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full flex-col"
          >
            {sidebarMode === "status" ? (
              <OrderStatusPanel
                order={activeOrder}
                isSubmitting={isSubmitting}
                onAddOrder={() => setSidebarMode(activeOrder ? "add-order" : "cart")}
                onShowBill={() => void loadBill()}
                onAdvanceStage={(stage) => void advanceOrder(stage)}
              />
            ) : sidebarMode === "bill" ? (
              <BillPanel
                bill={bill}
                isSubmitting={isSubmitting}
                onBackToStatus={() => setSidebarMode("status")}
                onPay={(method) => void payActiveOrder(method)}
                onStartNewOrder={startNewOrder}
              />
            ) : (
              <CartPanel
                mode={sidebarMode}
                cart={cart}
                activeOrder={activeOrder}
                tableNumber={RESTAURANT_INFO.tableNumber}
                isSubmitting={isSubmitting}
                onUpdateQty={updateCartQty}
                onEditItem={setEditingItem}
                onClearCart={clearCart}
                onPlaceOrder={() => void handlePlace()}
                onCancelAddOrder={() => setSidebarMode("status")}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </aside>

      {editingItem && (
        <DishEditModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={updateCartItemDetails}
          onRemove={removeFromCart}
        />
      )}
    </>
  );
}
