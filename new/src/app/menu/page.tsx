import type { Metadata } from "next";
import { OrderWorkspace } from "@/components/menu/OrderWorkspace";

export const metadata: Metadata = {
  title: "Menu & Order — The Nocturne",
  description: "Explore our curated late-night dishes and build your table order.",
};

export default function MenuPage() {
  return <OrderWorkspace initialPanel="cart" />;
}
