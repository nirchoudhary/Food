import { NextRequest, NextResponse } from "next/server";
import {
  createOrder,
  listOrders,
  type IncomingItemInput,
} from "@/lib/orderStore";

export async function GET() {
  const orders = listOrders();
  return NextResponse.json({ orders });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      items?: IncomingItemInput[];
      tableNumber?: number;
    };

    if (!Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one dish before placing an order." },
        { status: 400 }
      );
    }

    const order = createOrder(body.items, body.tableNumber);
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to place order right now.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
