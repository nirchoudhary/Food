"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  ForkKnife,
  MagnifyingGlass,
  Moon,
  Receipt,
  Sparkle,
  Sun,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { RESTAURANT_INFO } from "@/data/menuData";

interface BrandHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  hasActiveOrder: boolean;
  onOpenWelcome?: () => void;
}

export function BrandHeader({
  searchQuery,
  onSearchChange,
  hasActiveOrder,
  onOpenWelcome,
}: BrandHeaderProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  const navItems = [
    { href: "/menu", label: "Menu", icon: ForkKnife },
    { href: "/orders", label: "Orders", icon: Clock, badge: hasActiveOrder },
    { href: "/bill", label: "Bill", icon: Receipt },
  ];

  return (
    <header className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        <Link
          href="/"
          onClick={onOpenWelcome}
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-icon)] shadow-[0_0_18px_rgba(210,173,104,0.16)] group-hover:border-[var(--accent-gold)]">
            <span className="relative block h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-[#9b6a2c] via-[#d2ad68] to-[#f8e7b0]">
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[var(--surface-icon)]" />
            </span>
          </span>
          <span className="font-sans text-[1.35rem] font-semibold tracking-[0.01em] text-[var(--text-primary)] sm:text-[1.5rem]">
            {RESTAURANT_INFO.name}
          </span>
        </Link>

        {/* Pill search input matching the reference layout */}
        <label className="relative flex min-w-[210px] flex-1 items-center sm:min-w-[260px] lg:w-[290px] lg:flex-none">
          <span className="sr-only">Search your favorite food</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your favorite food"
            className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--surface-input)] py-2.5 pl-4 pr-10 text-[13.5px] font-normal text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none focus:ring-2 focus:ring-[#6e1824]/25"
          />
          <MagnifyingGlass
            weight="regular"
            className="pointer-events-none absolute right-3.5 h-4 w-4 text-[var(--accent-gold)]"
          />
        </label>
      </div>

      {/* Compact route navigation + smooth Dark / Light theme toggle */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <nav aria-label="Primary navigation" className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-transparent px-3.5 py-2 text-[12.5px] font-medium tracking-[0.04em] text-[var(--text-secondary)] uppercase hover:border-[var(--border-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
          >
            <Sparkle weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            Welcome
          </Link>
          {navItems.map(({ href, label, icon: Icon, badge }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-medium tracking-[0.04em] uppercase ${
                  active
                    ? "border-[#932232]/85 bg-gradient-to-r from-[#5a141d] via-[#7a1d2a] to-[#4a1019] text-[#fdf7ee] shadow-[0_0_20px_rgba(110,24,36,0.38)]"
                    : "border-[var(--border-subtle)] bg-[var(--surface-pill)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon
                  weight="duotone"
                  className={`h-3.5 w-3.5 ${
                    active ? "text-[#ebd094]" : "text-[var(--accent-gold)]"
                  }`}
                />
                {label}
                {badge && (
                  <span className="ml-0.5 h-2 w-2 rounded-full bg-[#d2ad68] shadow-[0_0_8px_rgba(210,173,104,0.9)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Animated Dark / Light Theme Switcher */}
        <button
          type="button"
          onClick={toggleTheme}
          role="switch"
          aria-checked={isLight}
          aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
          title={`Switch to ${isLight ? "dark" : "light"} theme`}
          className="relative ml-1 inline-flex h-9 w-[66px] shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-pill)] p-1 shadow-inner hover:bg-[var(--surface-hover)] focus:outline-none focus:ring-2 focus:ring-[#932232]/35"
        >
          {/* Ambient icons on track */}
          <Moon weight="duotone" className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-[var(--text-faint)]" />
          <Sun weight="duotone" className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[var(--text-faint)]" />

          {/* Sliding thumb */}
          <motion.span
            layout
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 30 }
            }
            className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full shadow-md ${
              isLight
                ? "ml-auto bg-gradient-to-br from-[#e7b65b] to-[#b87b22] text-[#fffaf2]"
                : "bg-gradient-to-br from-[#6e1824] to-[#3f0e16] text-[#ebd094]"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isLight ? (
                <motion.span
                  key="sun"
                  initial={prefersReducedMotion ? false : { rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun weight="fill" className="h-3.5 w-3.5" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={prefersReducedMotion ? false : { rotate: 90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { rotate: -90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon weight="fill" className="h-3.5 w-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
        </button>
      </div>
    </header>
  );
}
