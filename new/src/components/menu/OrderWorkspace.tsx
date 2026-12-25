"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Bag, CircleNotch, ForkKnife } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useOrder, type SidebarPanelMode } from "@/context/OrderContext";
import { useTheme } from "@/context/ThemeContext";
import { MENU_CATEGORIES, MENU_ITEMS } from "@/data/menuData";
import { formatCurrency } from "@/lib/format";
import type { CategoryId, MenuItem } from "@/types/restaurant";
import { BrandHeader } from "./BrandHeader";
import { CategoryTabs } from "./CategoryTabs";
import { DishCard } from "./DishCard";
import { OrderSidebar } from "./OrderSidebar";

// Lazy-load 3D modal bundle only when a user inspects a dish
const DishDetail3DModal = dynamic(
  () => import("./DishDetail3DModal").then((m) => m.DishDetail3DModal),
  { ssr: false }
);

interface OrderWorkspaceProps {
  initialPanel?: SidebarPanelMode;
}

export function OrderWorkspace({ initialPanel = "cart" }: OrderWorkspaceProps) {
  const prefersReducedMotion = useReducedMotion();
  const { theme } = useTheme();
  const {
    cart,
    activeOrder,
    setSidebarMode,
    loadBill,
    addToCart,
    getCartQty,
    reopenWelcome,
  } = useOrder();

  const [activeCategory, setActiveCategory] = useState<CategoryId>("promo");
  const [searchQuery, setSearchQuery] = useState("");
  const [items, setItems] = useState<MenuItem[]>(() =>
    MENU_ITEMS.filter((item) => item.categories.includes("promo"))
  );
  const [isLoading, setIsLoading] = useState(false);
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const syncedPanelRef = useRef<string | null>(null);

  // Sync sidebar panel with route once per route entry (don't fight user clicks!)
  useEffect(() => {
    if (syncedPanelRef.current === initialPanel) return;
    if (initialPanel === "bill") {
      if (activeOrder) {
        syncedPanelRef.current = initialPanel;
        void loadBill(activeOrder.id);
      } else {
        setSidebarMode("bill");
      }
      return;
    }

    syncedPanelRef.current = initialPanel;
    if (initialPanel === "status") {
      setSidebarMode("status");
    } else {
      setSidebarMode(activeOrder ? "add-order" : "cart");
    }
  }, [initialPanel, activeOrder, loadBill, setSidebarMode]);

  // Fetch filtered menu from our Next.js API route
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) {
          params.set("category", "all");
          params.set("q", searchQuery.trim());
        } else {
          params.set("category", activeCategory);
        }

        const res = await fetch(`/api/menu?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { items?: MenuItem[] };
        if (data.items) {
          setItems(data.items);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // Keep existing items visible if request fails transiently
        }
      } finally {
        setIsLoading(false);
      }
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [activeCategory, searchQuery]);

  const activeCategoryMeta = MENU_CATEGORIES.find((c) => c.id === activeCategory);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div
      data-theme={theme}
      className="nocturne-theme-root relative min-h-screen overflow-x-clip bg-[var(--surface-page)] text-[var(--text-primary)]"
    >
      {/* Ambient Nocturne glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 40% at 10% 0%, var(--glow-top) 0%, transparent 65%), radial-gradient(ellipse 45% 35% at 92% 95%, var(--glow-bottom) 0%, transparent 70%)",
        }}
      />

      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto max-w-[1520px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
          {/* Left main pane matching the tablet POS layout */}
          <div className="flex min-w-0 flex-col">
            <BrandHeader
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              hasActiveOrder={Boolean(activeOrder)}
              onOpenWelcome={reopenWelcome}
            />

            <CategoryTabs
              categories={MENU_CATEGORIES}
              activeCategory={activeCategory}
              onSelect={(id) => {
                setSearchQuery("");
                setActiveCategory(id);
              }}
            />

            {/* Subtle active category caption */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h1 className="font-sans text-[1.35rem] font-semibold tracking-[0em] text-[var(--text-primary)] sm:text-[1.5rem]">
                  {searchQuery.trim()
                    ? `Results for "${searchQuery.trim()}"`
                    : activeCategoryMeta?.label ?? "Menu"}
                </h1>
                {!searchQuery.trim() && activeCategoryMeta && (
                  <p className="mt-0.5 text-[13px] font-normal text-[var(--text-muted)]">
                    {activeCategoryMeta.description}
                  </p>
                )}
              </div>
              {isLoading && (
                <CircleNotch weight="bold" className="h-4 w-4 animate-spin text-[var(--accent-gold)]" />
              )}
            </div>

            {/* 3-column dish grid matching screenshots */}
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-row)] px-6 py-20 text-center">
                <ForkKnife weight="duotone" className="h-8 w-8 text-[var(--accent-gold)]" />
                <p className="mt-3 font-sans text-lg font-semibold text-[var(--text-primary)]">
                  No dishes match your search
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Try another keyword or explore our curated evening categories.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 pb-20 sm:grid-cols-2 lg:pb-8 xl:grid-cols-3">
                {items.map((item, idx) => (
                  <DishCard
                    key={item.id}
                    item={item}
                    quantity={getCartQty(item.id)}
                    index={idx}
                    onAdd={(dish) => addToCart(dish)}
                    onInspect={(dish) => setInspectedDish(dish)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right split-pane sidebar (Current Order / Status / Add Order / Bill) */}
          <div id="order-panel" className="min-w-0">
            <OrderSidebar />
          </div>
        </div>
      </motion.div>

      {/* Mobile quick jump bar when items are in cart */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 lg:hidden">
          <a
            href="#order-panel"
            className="flex items-center justify-between rounded-2xl border border-[#d2ad68]/50 bg-gradient-to-r from-[#5c141e] via-[#821e2c] to-[#4b1118] px-5 py-3.5 text-sm font-semibold text-[#fdf7ee] shadow-[0_14px_34px_rgba(0,0,0,0.75)]"
          >
            <span className="inline-flex items-center gap-2">
              <Bag weight="duotone" className="h-4 w-4 text-[#ebd094]" />
              {cartCount} {cartCount === 1 ? "item" : "items"} selected
            </span>
            <span className="text-[#ebd094] tabular-nums">
              {formatCurrency(cartTotal)}
            </span>
          </a>
        </div>
      )}
      {/* Lazy-loaded 3D Dish Showcase Pop-up with Ingredients & Specifications */}
      {inspectedDish && (
        <DishDetail3DModal
          item={inspectedDish}
          onClose={() => setInspectedDish(null)}
          onAddToOrder={(dish, qty, spice, note) => addToCart(dish, spice, note, qty)}
        />
      )}
    </div>
  );
}
