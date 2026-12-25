import type { Metadata } from "next";
import { OrderWorkspace } from "@/components/menu/OrderWorkspace";

export const metadata: Metadata = {
  title: "Your Bill — The Nocturne",
  description: "Review your itemized statement and complete payment seamlessly.",
};

export default function BillPage() {
  return <OrderWorkspace initialPanel="bill" />;
}
