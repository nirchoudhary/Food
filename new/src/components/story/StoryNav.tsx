"use client";

import { List, Moon, Sun, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "@/context/ThemeContext";

export function StoryNav() {
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Over the hero video, keep crisp light text; once scrolled, match active theme
  const useDarkChrome = !scrolled || !isLight;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? isLight
            ? "border-b border-[#6e1824]/12 bg-[#faf7f2]/92 py-3.5 text-[#1a120f] backdrop-blur-md"
            : "border-b border-[#d2ad68]/15 bg-[#090706]/88 py-3.5 text-[#f6efe5] backdrop-blur-md"
          : "bg-gradient-to-b from-[#090706]/75 to-transparent py-5 text-[#f6efe5]"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Identity */}
        <a
          href="#hero"
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
              useDarkChrome
                ? "border-[#d2ad68]/45 bg-[#120d0b]/70 group-hover:border-[#d2ad68]"
                : "border-[#9a6c24]/45 bg-[#f2ece3] group-hover:border-[#9a6c24]"
            }`}
          >
            <span className="relative block h-3 w-3 rounded-full bg-gradient-to-tr from-[#9b6a2c] via-[#d2ad68] to-[#f8e7b0]">
              <span
                className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ${
                  useDarkChrome ? "bg-[#120d0b]" : "bg-[#f2ece3]"
                }`}
              />
            </span>
          </span>
          <span className="font-serif text-xl tracking-[0.26em] uppercase sm:text-2xl">
            TAJ
          </span>
        </a>

        {/* Minimal Desktop Navigation: Open Menu, Book a Table & Theme Toggle */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 sm:flex"
        >
          <Link
            href="/menu"
            className={`text-[11px] font-medium tracking-[0.24em] uppercase transition-colors ${
              useDarkChrome
                ? "text-[#e7ddd0] hover:text-[#d2ad68]"
                : "text-[#3d3129] hover:text-[#7e1a28]"
            }`}
          >
            Open Menu
          </Link>
          <a
            href="#reserve"
            className={`border-b pb-1 text-[11px] font-medium tracking-[0.24em] uppercase transition-colors ${
              useDarkChrome
                ? "border-[#d2ad68]/75 text-[#ebd094] hover:border-[#f6efe5] hover:text-[#f6efe5]"
                : "border-[#8f2030]/75 text-[#7e1a28] hover:border-[#1a120f] hover:text-[#1a120f]"
            }`}
          >
            Book a Table
          </a>

          {/* Animated Dark / Light Theme Switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-checked={isLight}
            aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
            title={`Switch to ${isLight ? "dark" : "light"} theme`}
            className={`relative inline-flex h-8 w-[58px] shrink-0 cursor-pointer items-center rounded-full border p-0.5 backdrop-blur-sm focus:outline-none ${
              useDarkChrome
                ? "border-[#d2ad68]/40 bg-[#120d0b]/70"
                : "border-[#9a6c24]/35 bg-[#efe7db]"
            }`}
          >
            <Moon
              weight="duotone"
              className={`pointer-events-none absolute left-1.5 h-3 w-3 ${
                useDarkChrome ? "text-[#9f9082]" : "text-[#8a7a6f]"
              }`}
            />
            <Sun
              weight="duotone"
              className={`pointer-events-none absolute right-1.5 h-3 w-3 ${
                useDarkChrome ? "text-[#9f9082]" : "text-[#8a7a6f]"
              }`}
            />
            <motion.span
              layout
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 30 }
              }
              className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full shadow ${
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
                    <Sun weight="fill" className="h-3 w-3" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={prefersReducedMotion ? false : { rotate: 90, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { rotate: -90, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon weight="fill" className="h-3 w-3" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.span>
          </button>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border ${
              useDarkChrome
                ? "border-[#d2ad68]/35 bg-[#120d0b]/70 text-[#ebd094]"
                : "border-[#9a6c24]/35 bg-[#efe7db] text-[#7d5418]"
            }`}
          >
            {isLight ? <Sun weight="fill" className="h-4 w-4" /> : <Moon weight="fill" className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border ${
              useDarkChrome
                ? "border-[#d2ad68]/30 bg-[#120d0b]/70 text-[#f6efe5]"
                : "border-[#6e1824]/25 bg-[#f2ece3] text-[#1a120f]"
            }`}
          >
            {menuOpen ? (
              <X weight="bold" className="h-4 w-4" />
            ) : (
              <List weight="bold" className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile dropdown panel */}
      {menuOpen && (
        <div
          className={`border-t px-6 py-6 backdrop-blur-lg sm:hidden ${
            isLight
              ? "border-[#6e1824]/12 bg-[#faf7f2]/96 text-[#1a120f]"
              : "border-[#d2ad68]/15 bg-[#090706]/96 text-[#f6efe5]"
          }`}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
            <Link
              href="/menu"
              onClick={() => setMenuOpen(false)}
              className="font-serif text-2xl tracking-[0.06em]"
            >
              Open Menu
            </Link>
            <a
              href="#reserve"
              onClick={() => setMenuOpen(false)}
              className={`font-serif text-2xl tracking-[0.06em] ${
                isLight ? "text-[#7e1a28]" : "text-[#ebd094]"
              }`}
            >
              Book a Table
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
