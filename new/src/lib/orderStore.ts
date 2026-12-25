import { findMenuItem, RESTAURANT_INFO } from "@/data/menuData";
import { roundMoney } from "@/lib/format";
import type {
  BillSummary,
  OrderLineItem,
  OrderRecord,
  OrderStage,
  PaymentMethod,
  SpiceLevel,
} from "@/types/restaurant";

/**
 * Stage timing thresholds (in ms) so guests immediately experience a smooth,
 * realistic kitchen animation: Preparing Order -> Making Food -> Order Delivered.
 */
const PREPARING_MS = 5000;
const MAKING_MS = 12000;

interface StoreState {
  nextId: number;
  orders: Map<string, OrderRecord>;
}

const globalForStore = globalThis as unknown as {
  __nocturneOrderStore?: StoreState;
};

function getStore(): StoreState {
  if (!globalForStore.__nocturneOrderStore) {
    globalForStore.__nocturneOrderStore = {
      nextId: 101,
      orders: new Map<string, OrderRecord>(),
    };
  }
  return globalForStore.__nocturneOrderStore;
}

export interface IncomingItemInput {
  menuItemId: string;
  quantity: number;
  spiceLevel?: SpiceLevel;
  notes?: string;
}

function computeLineProgress(item: OrderLineItem, now: number): OrderLineItem {
  if (item.stage === "delivered" && item.progress >= 100) {
    return item;
  }

  const elapsed = Math.max(0, now - item.addedAt);
  let stage: OrderStage = "preparing";
  let progress = 0;

  if (elapsed < PREPARING_MS) {
    stage = "preparing";
    progress = Math.min(33, Math.round((elapsed / PREPARING_MS) * 33));
  } else if (elapsed < MAKING_MS) {
    stage = "making";
    const ratio = (elapsed - PREPARING_MS) / (MAKING_MS - PREPARING_MS);
    progress = Math.min(99, Math.round(33 + ratio * 66));
  } else {
    stage = "delivered";
    progress = 100;
  }

  return { ...item, stage, progress };
}

function refreshOrder(order: OrderRecord, now = Date.now()): OrderRecord {
  const updatedItems = order.items.map((item) => computeLineProgress(item, now));
  return { ...order, items: updatedItems };
}

function buildLineItems(inputs: IncomingItemInput[], now: number): OrderLineItem[] {
  const lines: OrderLineItem[] = [];
  for (const input of inputs) {
    const qty = Math.floor(Number(input.quantity));
    if (!Number.isFinite(qty) || qty <= 0) continue;

    const dish = findMenuItem(input.menuItemId);
    if (!dish) continue;

    lines.push({
      lineId: `line-${now}-${Math.random().toString(36).slice(2, 8)}`,
      menuItemId: dish.id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      quantity: Math.min(qty, 50),
      spiceLevel: input.spiceLevel ?? (dish.hasSpiceOption ? "Mild Spicy" : undefined),
      notes: input.notes?.trim() || undefined,
      addedAt: now,
      stage: "preparing",
      progress: 8,
    });
  }
  return lines;
}

export function listOrders(): OrderRecord[] {
  const store = getStore();
  const now = Date.now();
  return Array.from(store.orders.values())
    .map((o) => refreshOrder(o, now))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getOrderById(id: string): OrderRecord | null {
  const store = getStore();
  const order = store.orders.get(id);
  if (!order) return null;
  const refreshed = refreshOrder(order);
  store.orders.set(id, refreshed);
  return refreshed;
}

export function createOrder(
  inputs: IncomingItemInput[],
  tableNumber = RESTAURANT_INFO.tableNumber
): OrderRecord {
  const store = getStore();
  const now = Date.now();
  const lines = buildLineItems(inputs, now);
  if (lines.length === 0) {
    throw new Error("Order must contain at least one valid menu item.");
  }

  const numericId = store.nextId++;
  const id = String(numericId);
  const order: OrderRecord = {
    id,
    displayId: `#${numericId}`,
    tableNumber: Number.isFinite(tableNumber) && tableNumber > 0 ? Math.floor(tableNumber) : 12,
    items: lines,
    createdAt: now,
    updatedAt: now,
    paymentStatus: "unpaid",
  };
  store.orders.set(id, order);
  return order;
}

export function addItemsToOrder(id: string, inputs: IncomingItemInput[]): OrderRecord | null {
  const store = getStore();
  const existing = store.orders.get(id);
  if (!existing) return null;

  const now = Date.now();
  const newLines = buildLineItems(inputs, now);
  if (newLines.length === 0) {
    throw new Error("Please select at least one valid item to add.");
  }

  const refreshed = refreshOrder(existing, now);
  const updated: OrderRecord = {
    ...refreshed,
    items: [...refreshed.items, ...newLines],
    updatedAt: now,
    paymentStatus: "unpaid",
  };
  store.orders.set(id, updated);
  return updated;
}

export function advanceOrderStage(
  id: string,
  targetStage?: OrderStage
): OrderRecord | null {
  const store = getStore();
  const existing = store.orders.get(id);
  if (!existing) return null;

  const now = Date.now();
  const refreshed = refreshOrder(existing, now);
  const updatedItems = refreshed.items.map((item) => {
    const next: OrderStage =
      targetStage ??
      (item.stage === "preparing"
        ? "making"
        : item.stage === "making"
          ? "delivered"
          : "delivered");

    const addedAt =
      next === "preparing"
        ? now
        : next === "making"
          ? now - PREPARING_MS - 1000
          : now - MAKING_MS - 1000;
    const progress = next === "preparing" ? 15 : next === "making" ? 66 : 100;
    return { ...item, stage: next, progress, addedAt };
  });

  const updated: OrderRecord = {
    ...refreshed,
    items: updatedItems,
    updatedAt: now,
  };
  store.orders.set(id, updated);
  return updated;
}

export function calculateBill(id: string): BillSummary | null {
  const order = getOrderById(id);
  if (!order) return null;

  const billItems = order.items.map((line) => ({
    lineId: line.lineId,
    name: line.name,
    quantity: line.quantity,
    unitPrice: line.price,
    lineTotal: roundMoney(line.price * line.quantity),
    spiceLevel: line.spiceLevel,
  }));

  const subtotal = roundMoney(billItems.reduce((sum, item) => sum + item.lineTotal, 0));
  const serviceCharge = roundMoney(subtotal * RESTAURANT_INFO.serviceChargeRate);
  const tax = roundMoney(subtotal * RESTAURANT_INFO.taxRate);
  const total = roundMoney(subtotal + serviceCharge + tax);

  return {
    orderId: order.id,
    displayId: order.displayId,
    tableNumber: order.tableNumber,
    items: billItems,
    subtotal,
    serviceChargeRate: RESTAURANT_INFO.serviceChargeRate,
    serviceCharge,
    taxRate: RESTAURANT_INFO.taxRate,
    tax,
    total,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    paidAt: order.paidAt,
  };
}

export function payOrder(
  id: string,
  method: PaymentMethod = "UPI"
): BillSummary | null {
  const store = getStore();
  const existing = store.orders.get(id);
  if (!existing) return null;

  const now = Date.now();
  const refreshed = refreshOrder(existing, now);
  store.orders.set(id, {
    ...refreshed,
    paymentStatus: "paid",
    paymentMethod: method,
    paidAt: now,
    updatedAt: now,
  });

  return calculateBill(id);
}
