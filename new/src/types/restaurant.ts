export type CategoryId =
  | "promo"
  | "meal-set"
  | "soup"
  | "noodle"
  | "snack"
  | "sandwich";

export interface MenuCategory {
  id: CategoryId;
  label: string;
  description: string;
}

export interface DishCallout {
  label: string;
  detail: string;
  side: "left" | "right";
  topPercent: number;
}

export interface DishSpecs {
  calories: string;
  servingSize: string;
  ordersCount: string;
  rating: string;
  dietary?: string;
  allergens?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  displayWord: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  /** Optional dedicated per-dish cinematic video path (e.g. /videos/dish-kimbab.mp4) */
  video?: string;
  categories: CategoryId[];
  mostOrdered?: boolean;
  hasSpiceOption?: boolean;
  prepMinutes: number;
  ingredients: string[];
  callouts: DishCallout[];
  specs: DishSpecs;
}

export type SpiceLevel = "No Spice" | "Mild Spicy" | "Signature Heat";

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  spiceLevel?: SpiceLevel;
  notes?: string;
}

export type OrderStage = "preparing" | "making" | "delivered";

export interface OrderLineItem {
  lineId: string;
  menuItemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  spiceLevel?: SpiceLevel;
  notes?: string;
  addedAt: number;
  /** Live stage derived from elapsed time or manual override */
  stage: OrderStage;
  /** 0 to 100 smooth progress within the 3-stage pipeline */
  progress: number;
}

export type PaymentMethod = "UPI" | "Card" | "Counter";

export type PaymentStatus = "unpaid" | "paid";

export interface OrderRecord {
  id: string;
  displayId: string;
  tableNumber: number;
  items: OrderLineItem[];
  createdAt: number;
  updatedAt: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paidAt?: number;
}

export interface BillSummary {
  orderId: string;
  displayId: string;
  tableNumber: number;
  items: Array<{
    lineId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    spiceLevel?: SpiceLevel;
  }>;
  subtotal: number;
  serviceChargeRate: number;
  serviceCharge: number;
  taxRate: number;
  tax: number;
  total: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  paidAt?: number;
}
