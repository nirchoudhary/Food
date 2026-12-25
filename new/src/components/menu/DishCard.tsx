"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Fire, Play, Plus } from "@phosphor-icons/react";
import Image from "next/image";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@/types/restaurant";

interface DishCardProps {
  item: MenuItem;
  quantity: number;
  index: number;
  onAdd: (item: MenuItem) => void;
  onInspect: (item: MenuItem) => void;
}

export function DishCard({
  item,
  quantity,
  index,
  onAdd,
  onInspect,
}: DishCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const isSelected = quantity > 0;

  return (
    <motion.article
      layout
      role="button"
      tabIndex={0}
      aria-label={`View ${item.name} details and video`}
      onClick={() => onInspect(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onInspect(item);
        }
      }}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.045, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#932232]/50 ${
        isSelected ? "nocturne-card-active" : "nocturne-card"
      }`}
    >
      {/* Square dish image with "Most ordered" badge & subtle "3D" hover hint */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-input)]">
        <Image
          src={item.image}
          alt={item.name}
          fill
          priority={index < 3}
          loading={index < 3 ? undefined : "lazy"}
          decoding="async"
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 240px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
        />
        {item.mostOrdered && (
          <span className="absolute left-3 top-3 rounded-md border border-[#d2ad68]/40 bg-gradient-to-r from-[#7e1a28] to-[#56111b] px-2.5 py-1 text-[10px] font-semibold tracking-[0.06em] text-[#fdf6ea] shadow-md">
            Most ordered
          </span>
        )}
        <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#d2ad68]/40 bg-black/55 px-2.5 py-1 text-[10px] font-medium text-[#ebd094] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
          <Play weight="fill" className="h-2.5 w-2.5" />
          Watch
        </span>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="font-sans text-[1.06rem] font-semibold leading-snug tracking-[0em] text-[var(--text-primary)]">
            {item.name}
          </h3>
          {item.hasSpiceOption && (
            <Fire
              weight="duotone"
              className="h-4 w-4 shrink-0 text-[var(--accent-gold)]"
              aria-label="Customizable spice level"
            />
          )}
        </div>

        <p className="mt-1.5 line-clamp-2 text-[12.5px] font-normal leading-[1.55] text-[var(--text-muted)]">
          {item.description}
        </p>

        {/* Bottom price & action row matching reference layout */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
          <div className="flex flex-wrap items-baseline gap-2">
            {item.originalPrice && (
              <span className="text-[12.5px] font-normal text-[var(--text-faint)] line-through tabular-nums">
                {formatCurrency(item.originalPrice)}
              </span>
            )}
            <span className="text-[1.02rem] font-semibold tracking-[0.01em] text-[var(--accent-price)] tabular-nums">
              {formatCurrency(item.price)}
            </span>
          </div>

          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(item);
            }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
            aria-label={
              isSelected
                ? `Add another ${item.name} (${quantity} in order)`
                : `Add ${item.name} to order`
            }
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm font-semibold ${
              isSelected
                ? "border-2 border-[var(--qty-border)] bg-[var(--qty-bg)] text-[var(--qty-text)] shadow-[0_0_14px_rgba(147,34,50,0.25)]"
                : "border border-[#d2ad68]/35 bg-gradient-to-br from-[#8f2030] to-[#5d141e] text-[#fdf7ee] shadow-[0_4px_14px_-4px_rgba(147,34,50,0.7)] hover:from-[#a8293b] hover:to-[#6e1824]"
            }`}
          >
            {isSelected ? (
              <span className="tabular-nums">{quantity}</span>
            ) : (
              <Plus weight="bold" className="h-4 w-4" />
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
