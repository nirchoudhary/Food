import { NextRequest, NextResponse } from "next/server";
import { advanceOrderStage, getOrderById } from "@/lib/orderStore";
import type { OrderStage } from "@/types/restaurant";

const VALID_STAGES: OrderStage[] = ["preparing", "making", "delivered"];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let stage: OrderStage | undefined;

  try {
    const body = (await request.json()) as { stage?: string };
    if (body?.stage && VALID_STAGES.includes(body.stage as OrderStage)) {
      stage = body.stage as OrderStage;
    }
  } catch {
    // Allow empty body to advance to the next stage
  }

  const order = advanceOrderStage(id, stage);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}
