import type { Metadata } from "next";
import { PaymentWorkspace } from "@/components/payment/PaymentWorkspace";

export const metadata: Metadata = {
  title: "Payment — TAJ",
  description: "Complete your order via UPI, Card, or at the counter.",
};

export default function PaymentPage() {
  return <PaymentWorkspace />;
}
