import { NextRequest, NextResponse } from "next/server";
import { MENU_CATEGORIES, MENU_ITEMS, RESTAURANT_INFO } from "@/data/menuData";
import type { CategoryId } from "@/types/restaurant";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawCategory = searchParams.get("category")?.trim().toLowerCase() ?? "all";
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  let items = MENU_ITEMS;

  if (rawCategory && rawCategory !== "all") {
    items = items.filter((item) =>
      item.categories.includes(rawCategory as CategoryId)
    );
  }

  if (query) {
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.categories.some((c) => c.includes(query))
    );
  }

  return NextResponse.json({
    restaurant: RESTAURANT_INFO,
    categories: MENU_CATEGORIES,
    items,
  });
}
