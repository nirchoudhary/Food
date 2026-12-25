import { NextRequest, NextResponse } from "next/server";
import { addItemsToOrder, type IncomingItemInput } from "@/lib/orderStore";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    const body = (await request.json()) as { items?: IncomingItemInput[] };
    if (!Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one item to add." },
        { status: 400 }
      );
    }

    const order = addItemsToOrder(id, body.items);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not add items to order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
