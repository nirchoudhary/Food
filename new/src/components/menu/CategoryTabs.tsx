"use client";

import { motion } from "framer-motion";
import {
  BowlFood,
  BowlSteam,
  Cookie,
  Fire,
  ForkKnife,
  Hamburger,
} from "@phosphor-icons/react";
import type { CategoryId, MenuCategory } from "@/types/restaurant";

interface CategoryTabsProps {
  categories: MenuCategory[];
  activeCategory: CategoryId;
  onSelect: (id: CategoryId) => void;
}

const CATEGORY_ICONS: Record<CategoryId, typeof Fire> = {
  promo: Fire,
  "meal-set": ForkKnife,
  soup: BowlSteam,
  noodle: BowlFood,
  snack: Cookie,
  sandwich: Hamburger,
};

export function CategoryTabs({
  categories,
  activeCategory,
  onSelect,
}: CategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Menu categories"
      className="flex items-center gap-2.5 overflow-x-auto py-4 no-scrollbar"
    >
      {categories.map((cat) => {
        const Icon = CATEGORY_ICONS[cat.id];
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onSelect(cat.id)}
            className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium tracking-[0.01em] ${
              isActive
                ? "border-[#a62d3d] text-[#fdf7ee]"
                : "border-[var(--border-subtle)] bg-[var(--surface-pill)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryPill"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#5a141d] via-[#751a27] to-[#411017] shadow-[0_6px_18px_-6px_rgba(147,34,50,0.6)]"
              />
            )}
            <Icon
              weight="duotone"
              className={`h-4 w-4 ${
                isActive ? "text-[#ebd094]" : "text-[var(--accent-gold)]"
              }`}
            />
            <span>{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}
