import { NextRequest, NextResponse } from "next/server";
import { payOrder } from "@/lib/orderStore";
import type { PaymentMethod } from "@/types/restaurant";

const VALID_METHODS: PaymentMethod[] = ["UPI", "Card", "Counter"];

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let method: PaymentMethod = "UPI";

  try {
    const body = (await request.json()) as { method?: string };
    if (body?.method && VALID_METHODS.includes(body.method as PaymentMethod)) {
      method = body.method as PaymentMethod;
    }
  } catch {
    // Default to UPI when body is omitted
  }

  const bill = payOrder(id, method);
  if (!bill) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ bill, message: "Payment completed successfully." });
}
