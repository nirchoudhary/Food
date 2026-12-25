import type { Metadata } from "next";
import { OrderWorkspace } from "@/components/menu/OrderWorkspace";

export const metadata: Metadata = {
  title: "Order Status — The Nocturne",
  description: "Track your dishes live from preparation to table delivery.",
};

export default function OrdersPage() {
  return <OrderWorkspace initialPanel="status" />;
}
