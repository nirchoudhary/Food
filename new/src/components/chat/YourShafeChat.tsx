"use client";

import {
  ArrowCounterClockwise,
  Check,
  PaperPlaneTilt,
  Plus,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useOrder } from "@/context/OrderContext";
import { useTheme } from "@/context/ThemeContext";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@/types/restaurant";
import { ShafeEmblem } from "./ShafeEmblem";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  dishes?: MenuItem[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "shafe-welcome",
  role: "assistant",
  content:
    "Good evening. I am your Shafe — your personal culinary guide for TAJ. Ask for signature recommendations, spice levels, pairings, allergens, or evening hours.",
};

const QUICK_PROMPTS = [
  "Chef's signature picks",
  "Something spicy",
  "Vegetarian & light",
  "Best meal set for 2",
  "Hours & reservations",
];

const EASE_NOCTURNE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function YourShafeChat() {
  const prefersReducedMotion = useReducedMotion();
  const pathname = usePathname();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const { cart, addToCart } = useOrder();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const hasMobileCartBar =
    cart.length > 0 && (pathname === "/menu" || pathname === "/orders" || pathname === "/bill");

  // Scroll to newest message smoothly
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, isOpen]);

  // Focus input when opening & close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 220);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/shafe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== WELCOME_MESSAGE.id)
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        dishes?: MenuItem[];
        error?: string;
      };

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          res.ok && data.reply
            ? data.reply
            : data.error || "Pardon me — I had a brief hiccup. Please ask again.",
        dishes: Array.isArray(data.dishes) ? data.dishes : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: "I'm momentarily unreachable. Please try again in a second.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleReset = () => {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
  };

  const handleQuickAdd = (dish: MenuItem) => {
    addToCart(dish);
    setAddedIds((prev) => ({ ...prev, [dish.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [dish.id]: false }));
    }, 1500);
  };

  const positionClass = hasMobileCartBar
    ? "bottom-24 right-4 sm:right-6 lg:bottom-6"
    : "bottom-5 right-4 sm:bottom-6 sm:right-6";

  return (
    <div
      className={`pointer-events-none fixed z-[45] flex flex-col items-end ${positionClass}`}
    >
      {/* Floating Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="shafe-window"
            role="dialog"
            aria-label="your Shafe AI culinary concierge"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            transition={{ duration: 0.34, ease: EASE_NOCTURNE }}
            className={`pointer-events-auto mb-3.5 flex h-[min(560px,calc(100dvh-7.5rem))] w-[min(392px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[22px] border backdrop-blur-xl ${
              isLight
                ? "border-[#8f2030]/20 bg-[#faf7f2]/96 text-[#1a120f] shadow-[0_28px_70px_-20px_rgba(48,26,18,0.34)]"
                : "border-[#d2ad68]/32 bg-[#0f0b09]/95 text-[#f6efe5] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.92),0_0_0_1px_rgba(210,173,104,0.08)]"
            }`}
          >
            {/* Subtle top burgundy/gold glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28"
              style={{
                background: isLight
                  ? "radial-gradient(ellipse 80% 70% at 15% 0%, rgba(147,34,50,0.09) 0%, transparent 72%)"
                  : "radial-gradient(ellipse 80% 70% at 18% 0%, rgba(110,24,36,0.42) 0%, transparent 72%)",
              }}
            />

            {/* Header */}
            <header
              className={`relative z-10 flex items-center justify-between border-b px-4 py-3.5 ${
                isLight ? "border-[#6e1824]/12" : "border-[#d2ad68]/16"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full border ${
                    isLight
                      ? "border-[#8f2030]/30 bg-[#f2ece3]"
                      : "border-[#d2ad68]/45 bg-[#18110e] shadow-[0_0_18px_rgba(210,173,104,0.2)]"
                  }`}
                >
                  <ShafeEmblem
                    className="h-6 w-6"
                    tone={isLight ? "burgundy" : "gold"}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 bg-[#49c576] ${
                      isLight ? "border-[#faf7f2]" : "border-[#0f0b09]"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-[1.12rem] font-medium leading-tight tracking-[0.02em]">
                    your Shafe
                  </h2>
                  <p
                    className={`mt-0.5 text-[10px] font-medium tracking-[0.2em] uppercase ${
                      isLight ? "text-[#7e1a28]" : "text-[#d2ad68]"
                    }`}
                  >
                    Culinary AI Concierge
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset conversation"
                    title="Reset conversation"
                    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
                      isLight
                        ? "border-[#6e1824]/12 text-[#5f5047] hover:border-[#8f2030]/35 hover:text-[#7e1a28]"
                        : "border-[#d2ad68]/18 text-[#a99a8c] hover:border-[#d2ad68]/45 hover:text-[#ebd094]"
                    }`}
                  >
                    <ArrowCounterClockwise weight="bold" className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close your Shafe chat"
                  className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition ${
                    isLight
                      ? "border-[#6e1824]/12 text-[#5f5047] hover:border-[#8f2030]/35 hover:text-[#1a120f]"
                      : "border-[#d2ad68]/18 text-[#c2b4a5] hover:border-[#d2ad68]/45 hover:text-[#fbf6ef]"
                  }`}
                >
                  <X weight="bold" className="h-3.5 w-3.5" />
                </button>
              </div>
            </header>

            {/* Message Feed */}
            <div className="relative z-10 flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <motion.div
                    key={msg.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE_NOCTURNE }}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`flex max-w-[88%] items-end gap-2 ${
                        isUser ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {!isUser && (
                        <div
                          className={`mb-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            isLight
                              ? "border-[#8f2030]/25 bg-[#f2ece3]"
                              : "border-[#d2ad68]/32 bg-[#1a120e]"
                          }`}
                        >
                          <ShafeEmblem
                            className="h-4 w-4"
                            tone={isLight ? "burgundy" : "gold"}
                          />
                        </div>
                      )}

                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isUser
                            ? "rounded-br-sm border border-[#d2ad68]/35 bg-gradient-to-br from-[#6e1824] via-[#86202e] to-[#4e121a] text-[#fdf7ee] shadow-[0_8px_22px_-12px_rgba(110,24,36,0.75)]"
                            : isLight
                            ? "rounded-bl-sm border border-[#6e1824]/12 bg-white text-[#2e231e] shadow-sm"
                            : "rounded-bl-sm border border-[#d2ad68]/16 bg-[#18110e]/90 text-[#e9dfd2]"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>

                    {/* Interactive Dish Recommendation Cards */}
                    {msg.dishes && msg.dishes.length > 0 && (
                      <div className="mt-2.5 w-full space-y-2 pl-8">
                        {msg.dishes.map((dish) => {
                          const wasAdded = Boolean(addedIds[dish.id]);
                          return (
                            <div
                              key={dish.id}
                              className={`flex items-center gap-2.5 rounded-xl border p-2 transition ${
                                isLight
                                  ? "border-[#6e1824]/12 bg-white hover:border-[#8f2030]/35"
                                  : "border-[#d2ad68]/16 bg-[#150f0d] hover:border-[#d2ad68]/40"
                              }`}
                            >
                              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                                <Image
                                  src={dish.image}
                                  alt={dish.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[12.5px] font-medium leading-tight">
                                  {dish.name}
                                </p>
                                <p
                                  className={`mt-0.5 text-[11px] tabular-nums ${
                                    isLight ? "text-[#7e1a28]" : "text-[#ebd094]"
                                  }`}
                                >
                                  {formatCurrency(dish.price)} · {dish.prepMinutes}m
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleQuickAdd(dish)}
                                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[10.5px] font-semibold tracking-[0.06em] uppercase transition ${
                                  wasAdded
                                    ? "border-[#3c8d56] bg-[#1f3324] text-[#9de0ae]"
                                    : isLight
                                    ? "border-[#8f2030]/35 bg-[#fdf1f2] text-[#7e1a28] hover:bg-[#7e1a28] hover:text-[#fdf7ee]"
                                    : "border-[#d2ad68]/38 bg-[#241614] text-[#ebd094] hover:bg-[#6e1824] hover:text-[#fdf7ee]"
                                }`}
                              >
                                {wasAdded ? (
                                  <>
                                    <Check weight="bold" className="h-3 w-3" />
                                    Added
                                  </>
                                ) : (
                                  <>
                                    <Plus weight="bold" className="h-3 w-3" />
                                    Add
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}

                        <Link
                          href="/menu"
                          onClick={() => setIsOpen(false)}
                          className={`inline-block pt-0.5 text-[10.5px] font-medium tracking-[0.16em] uppercase transition ${
                            isLight
                              ? "text-[#7e1a28] hover:text-[#1a120f]"
                              : "text-[#d2ad68] hover:text-[#fbf6ef]"
                          }`}
                        >
                          View Full Menu →
                        </Link>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Quick suggestion chips on fresh conversation */}
              {messages.length === 1 && !isSending && (
                <div className="flex flex-wrap gap-1.5 pl-8 pt-1">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                        isLight
                          ? "border-[#8f2030]/20 bg-[#f2ece3] text-[#4d3f36] hover:border-[#8f2030]/55 hover:text-[#7e1a28]"
                          : "border-[#d2ad68]/24 bg-[#18110e] text-[#d6c8b8] hover:border-[#d2ad68]/60 hover:text-[#ebd094]"
                      }`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {/* Animated typing indicator */}
              {isSending && (
                <div className="flex items-end gap-2">
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                      isLight
                        ? "border-[#8f2030]/25 bg-[#f2ece3]"
                        : "border-[#d2ad68]/32 bg-[#1a120e]"
                    }`}
                  >
                    <ShafeEmblem
                      className="h-4 w-4"
                      tone={isLight ? "burgundy" : "gold"}
                    />
                  </div>
                  <div
                    className={`flex items-center gap-1.5 rounded-2xl rounded-bl-sm border px-4 py-3 ${
                      isLight
                        ? "border-[#6e1824]/12 bg-white"
                        : "border-[#d2ad68]/16 bg-[#18110e]/90"
                    }`}
                  >
                    {[0, 1, 2].map((idx) => (
                      <motion.span
                        key={idx}
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { opacity: [0.3, 1, 0.3], y: [0, -2.5, 0] }
                        }
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: idx * 0.16,
                          ease: "easeInOut",
                        }}
                        className={`h-1.5 w-1.5 rounded-full ${
                          isLight ? "bg-[#8f2030]" : "bg-[#d2ad68]"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className={`relative z-10 border-t px-3.5 pb-3 pt-2.5 ${
                isLight
                  ? "border-[#6e1824]/12 bg-[#f5efe6]/80"
                  : "border-[#d2ad68]/14 bg-[#0b0807]/85"
              }`}
            >
              <div
                className={`flex items-center gap-2 rounded-full border pl-4 pr-1.5 py-1.5 transition focus-within:ring-2 ${
                  isLight
                    ? "border-[#6e1824]/18 bg-white focus-within:border-[#8f2030]/55 focus-within:ring-[#8f2030]/15"
                    : "border-[#d2ad68]/24 bg-[#16100d] focus-within:border-[#d2ad68]/60 focus-within:ring-[#d2ad68]/15"
                }`}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask your Shafe..."
                  maxLength={500}
                  disabled={isSending}
                  className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#8d7d70] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label="Send message to your Shafe"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#d2ad68]/45 bg-gradient-to-br from-[#6e1824] to-[#932232] text-[#ebd094] shadow-[0_6px_16px_-6px_rgba(147,34,50,0.8)] transition hover:from-[#821e2b] hover:to-[#a12638] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <PaperPlaneTilt weight="fill" className="h-3.5 w-3.5" />
                </button>
              </div>
              <p
                className={`mt-2 text-center text-[9.5px] tracking-[0.2em] uppercase ${
                  isLight ? "text-[#84746a]" : "text-[#7a6b5e]"
                }`}
              >
                TAJ · your Shafe AI
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill / Medallion */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close your Shafe" : "Open your Shafe AI chat"}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.035, y: -1.5 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
        className={`group pointer-events-auto relative flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border backdrop-blur-md transition-shadow focus:outline-none focus:ring-2 ${
          isOpen
            ? "h-12 w-12 justify-center p-0"
            : "py-2 pl-2.5 pr-4 sm:py-2.5 sm:pl-3 sm:pr-5"
        } ${
          isLight
            ? "border-[#8f2030]/40 bg-[#faf7f2]/95 text-[#1a120f] shadow-[0_14px_34px_-10px_rgba(48,26,18,0.34)] hover:border-[#7e1a28] focus:ring-[#8f2030]/35"
            : "border-[#d2ad68]/50 bg-[#120d0b]/92 text-[#f6efe5] shadow-[0_16px_42px_-10px_rgba(0,0,0,0.9),0_0_24px_rgba(110,24,36,0.45)] hover:border-[#ebd094] hover:shadow-[0_16px_46px_-8px_rgba(0,0,0,0.95),0_0_28px_rgba(210,173,104,0.28)] focus:ring-[#d2ad68]/45"
        }`}
      >
        {/* Soft pulsing gold halo when closed */}
        {!isOpen && !prefersReducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background: isLight
                ? "radial-gradient(circle at 20% 50%, rgba(147,34,50,0.12), transparent 65%)"
                : "radial-gradient(circle at 20% 50%, rgba(210,173,104,0.18), transparent 65%)",
            }}
          />
        )}

        {isOpen ? (
          <X
            weight="bold"
            className={`h-5 w-5 ${isLight ? "text-[#7e1a28]" : "text-[#ebd094]"}`}
          />
        ) : (
          <>
            <span
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                isLight
                  ? "border-[#8f2030]/30 bg-gradient-to-br from-[#fdf1f2] to-[#f2ece3]"
                  : "border-[#d2ad68]/45 bg-gradient-to-br from-[#3b1218] via-[#1b110e] to-[#120d0b] shadow-[inset_0_1px_0_rgba(235,208,148,0.25)]"
              }`}
            >
              <ShafeEmblem
                className="h-[22px] w-[22px]"
                tone={isLight ? "burgundy" : "gold"}
              />
              <span
                aria-hidden="true"
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 bg-[#49c576] ${
                  isLight ? "border-[#faf7f2]" : "border-[#120d0b]"
                }`}
              />
            </span>
            <span className="flex flex-col items-start text-left">
              <span className="font-serif text-[0.98rem] font-medium leading-none tracking-[0.02em]">
                your Shafe
              </span>
              <span
                className={`mt-1 text-[9px] font-medium tracking-[0.2em] uppercase ${
                  isLight ? "text-[#7e1a28]" : "text-[#d2ad68]"
                }`}
              >
                Ask AI
              </span>
            </span>
          </>
        )}
      </motion.button>
    </div>
  );
}
