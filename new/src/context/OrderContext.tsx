"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { RESTAURANT_INFO } from "@/data/menuData";
import type {
  BillSummary,
  CartItem,
  MenuItem,
  OrderRecord,
  OrderStage,
  PaymentMethod,
  SpiceLevel,
} from "@/types/restaurant";

export type SidebarPanelMode = "cart" | "status" | "add-order" | "bill";

interface OrderContextValue {
  cart: CartItem[];
  activeOrder: OrderRecord | null;
  bill: BillSummary | null;
  sidebarMode: SidebarPanelMode;
  setSidebarMode: (mode: SidebarPanelMode) => void;
  isSubmitting: boolean;
  error: string | null;
  clearError: () => void;
  welcomeDismissed: boolean;
  dismissWelcome: () => void;
  reopenWelcome: () => void;
  addToCart: (
    item: MenuItem,
    spiceLevel?: SpiceLevel,
    notes?: string,
    quantity?: number
  ) => void;
  updateCartQty: (menuItemId: string, delta: number) => void;
  updateCartItemDetails: (
    menuItemId: string,
    updates: { spiceLevel?: SpiceLevel; notes?: string }
  ) => void;
  removeFromCart: (menuItemId: string) => void;
  clearCart: () => void;
  getCartQty: (menuItemId: string) => number;
  placeOrder: () => Promise<OrderRecord | null>;
  addMoreToActiveOrder: () => Promise<OrderRecord | null>;
  advanceOrder: (stage?: OrderStage) => Promise<OrderRecord | null>;
  loadBill: (orderId?: string) => Promise<BillSummary | null>;
  payActiveOrder: (method: PaymentMethod) => Promise<BillSummary | null>;
  startNewOrder: () => void;
}

const OrderContext = createContext<OrderContextValue | null>(null);

const ORDER_ID_STORAGE_KEY = "nocturne_active_order_id";

export function OrderProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [bill, setBill] = useState<BillSummary | null>(null);
  const [sidebarMode, setSidebarMode] = useState<SidebarPanelMode>("cart");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);

  const clearError = useCallback(() => setError(null), []);
  const dismissWelcome = useCallback(() => setWelcomeDismissed(true), []);
  const reopenWelcome = useCallback(() => setWelcomeDismissed(false), []);

  // Rehydrate existing order ID if still present on server
  useEffect(() => {
    try {
      const savedId = window.sessionStorage.getItem(ORDER_ID_STORAGE_KEY);
      if (!savedId) return;
      fetch(`/api/orders/${savedId}`, { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.order) {
            setActiveOrder(data.order as OrderRecord);
          } else {
            window.sessionStorage.removeItem(ORDER_ID_STORAGE_KEY);
          }
        })
        .catch(() => {
          // Ignore network errors on hydration
        });
    } catch {
      // sessionStorage unavailable
    }
  }, []);

  // Poll active order every 1.5s while any item is not yet delivered
  useEffect(() => {
    if (!activeOrder) return;
    const allDelivered = activeOrder.items.every((item) => item.stage === "delivered");
    if (allDelivered) return;

    const timer = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${activeOrder.id}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { order?: OrderRecord };
        if (data.order) {
          setActiveOrder(data.order);
        }
      } catch {
        // Silent retry on next tick
      }
    }, 1500);

    return () => window.clearInterval(timer);
  }, [activeOrder]);

  const addToCart = useCallback(
    (
      item: MenuItem,
      spiceLevel?: SpiceLevel,
      notes?: string,
      quantity = 1
    ) => {
      const addQty = Math.max(1, Math.floor(quantity));
      setError(null);
      setCart((prev) => {
        const existing = prev.find((c) => c.menuItemId === item.id);
        if (existing) {
          return prev.map((c) =>
            c.menuItemId === item.id
              ? {
                  ...c,
                  quantity: c.quantity + addQty,
                  spiceLevel: spiceLevel ?? c.spiceLevel,
                  notes: notes !== undefined ? notes : c.notes,
                }
              : c
          );
        }
        return [
          ...prev,
          {
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: addQty,
            spiceLevel: spiceLevel ?? (item.hasSpiceOption ? "Mild Spicy" : undefined),
            notes,
          },
        ];
      });
    },
    []
  );

  const updateCartQty = useCallback((menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.menuItemId === menuItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const updateCartItemDetails = useCallback(
    (
      menuItemId: string,
      updates: { spiceLevel?: SpiceLevel; notes?: string }
    ) => {
      setCart((prev) =>
        prev.map((item) =>
          item.menuItemId === menuItemId ? { ...item, ...updates } : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((menuItemId: string) => {
    setCart((prev) => prev.filter((item) => item.menuItemId !== menuItemId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const getCartQty = useCallback(
    (menuItemId: string) =>
      cart.find((item) => item.menuItemId === menuItemId)?.quantity ?? 0,
    [cart]
  );

  const placeOrder = useCallback(async () => {
    if (cart.length === 0) {
      setError("Please add at least one dish to place your order.");
      return null;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableNumber: RESTAURANT_INFO.tableNumber,
          items: cart.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            spiceLevel: item.spiceLevel,
            notes: item.notes,
          })),
        }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Unable to place order.");
      }

      setActiveOrder(data.order);
      setBill(null);
      setCart([]);
      setSidebarMode("status");
      try {
        window.sessionStorage.setItem(ORDER_ID_STORAGE_KEY, data.order.id);
      } catch {
        // Ignore storage errors
      }
      return data.order;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order.");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [cart]);

  const addMoreToActiveOrder = useCallback(async () => {
    if (!activeOrder) return placeOrder();
    if (cart.length === 0) {
      setError("Select at least one new dish to add to your order.");
      return null;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${activeOrder.id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            spiceLevel: item.spiceLevel,
            notes: item.notes,
          })),
        }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Unable to add items.");
      }
      setActiveOrder(data.order);
      setBill(null);
      setCart([]);
      setSidebarMode("status");
      return data.order;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add items.");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [activeOrder, cart, placeOrder]);

  const advanceOrder = useCallback(
    async (stage?: OrderStage) => {
      if (!activeOrder) return null;
      try {
        const res = await fetch(`/api/orders/${activeOrder.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(stage ? { stage } : {}),
        });
        const data = (await res.json()) as { order?: OrderRecord };
        if (res.ok && data.order) {
          setActiveOrder(data.order);
          return data.order;
        }
      } catch {
        // Ignore transient errors
      }
      return null;
    },
    [activeOrder]
  );

  const loadBill = useCallback(
    async (orderId?: string) => {
      const targetId = orderId ?? activeOrder?.id;
      if (!targetId) return null;
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/orders/${targetId}/bill`, {
          cache: "no-store",
        });
        const data = (await res.json()) as { bill?: BillSummary; error?: string };
        if (!res.ok || !data.bill) {
          throw new Error(data.error || "Unable to load bill.");
        }
        setBill(data.bill);
        setSidebarMode("bill");
        return data.bill;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load bill.");
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeOrder]
  );

  const payActiveOrder = useCallback(
    async (method: PaymentMethod) => {
      if (!activeOrder) return null;
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/orders/${activeOrder.id}/pay`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method }),
        });
        const data = (await res.json()) as { bill?: BillSummary; error?: string };
        if (!res.ok || !data.bill) {
          throw new Error(data.error || "Payment failed.");
        }
        setBill(data.bill);
        setActiveOrder((prev) =>
          prev
            ? {
                ...prev,
                paymentStatus: "paid",
                paymentMethod: method,
                paidAt: data.bill?.paidAt,
              }
            : null
        );
        return data.bill;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Payment failed.");
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [activeOrder]
  );

  const startNewOrder = useCallback(() => {
    setCart([]);
    setActiveOrder(null);
    setBill(null);
    setSidebarMode("cart");
    setError(null);
    try {
      window.sessionStorage.removeItem(ORDER_ID_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<OrderContextValue>(
    () => ({
      cart,
      activeOrder,
      bill,
      sidebarMode,
      setSidebarMode,
      isSubmitting,
      error,
      clearError,
      welcomeDismissed,
      dismissWelcome,
      reopenWelcome,
      addToCart,
      updateCartQty,
      updateCartItemDetails,
      removeFromCart,
      clearCart,
      getCartQty,
      placeOrder,
      addMoreToActiveOrder,
      advanceOrder,
      loadBill,
      payActiveOrder,
      startNewOrder,
    }),
    [
      cart,
      activeOrder,
      bill,
      sidebarMode,
      isSubmitting,
      error,
      clearError,
      welcomeDismissed,
      dismissWelcome,
      reopenWelcome,
      addToCart,
      updateCartQty,
      updateCartItemDetails,
      removeFromCart,
      clearCart,
      getCartQty,
      placeOrder,
      addMoreToActiveOrder,
      advanceOrder,
      loadBill,
      payActiveOrder,
      startNewOrder,
    ]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error("useOrder must be used inside OrderProvider");
  }
  return ctx;
}
