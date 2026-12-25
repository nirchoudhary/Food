import { NextRequest, NextResponse } from "next/server";
import { calculateBill } from "@/lib/orderStore";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const bill = calculateBill(id);
  if (!bill) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ bill });
}
