"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Fire, X } from "@phosphor-icons/react";
import { GulpDeleteButton } from "@/components/ui/GulpDeleteButton";
import Image from "next/image";
import { useState } from "react";
import { formatCurrency } from "@/lib/format";
import type { CartItem, SpiceLevel } from "@/types/restaurant";

interface DishEditModalProps {
  item: CartItem | null;
  onClose: () => void;
  onSave: (
    menuItemId: string,
    updates: { spiceLevel?: SpiceLevel; notes?: string }
  ) => void;
  onRemove: (menuItemId: string) => void;
}

const SPICE_LEVELS: SpiceLevel[] = ["No Spice", "Mild Spicy", "Signature Heat"];

function DishEditModalContent({
  item,
  onClose,
  onSave,
  onRemove,
}: {
  item: CartItem;
  onClose: () => void;
  onSave: (
    menuItemId: string,
    updates: { spiceLevel?: SpiceLevel; notes?: string }
  ) => void;
  onRemove: (menuItemId: string) => void;
}) {
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(
    item.spiceLevel ?? "Mild Spicy"
  );
  const [notes, setNotes] = useState(item.notes ?? "");

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${item.name}`}
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 8 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-modal)] text-[var(--text-primary)] shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div>
            <h3 className="font-sans text-base font-semibold text-[var(--text-primary)]">
              {item.name}
            </h3>
            <p className="text-xs text-[var(--accent-price)]">
              {formatCurrency(item.price)} · Qty {item.quantity}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close customize modal"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <X weight="bold" className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium tracking-[0.1em] text-[var(--text-secondary)] uppercase">
            <Fire weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            Heat Preference
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SPICE_LEVELS.map((level) => {
              const active = spiceLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSpiceLevel(level)}
                  className={`cursor-pointer rounded-xl border px-2.5 py-2 text-[11px] font-medium ${
                    active
                      ? "border-[#a62d3d] bg-[#6e1824] text-[#fdf7ee]"
                      : "border-[var(--border-subtle)] bg-[var(--surface-input)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="dish-notes"
            className="mb-2 block text-xs font-medium tracking-[0.1em] text-[var(--text-secondary)] uppercase"
          >
            Kitchen Notes
          </label>
          <textarea
            id="dish-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Allergies, sauce on the side, extra scallions..."
            className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-input)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] focus:border-[var(--border-strong)] focus:bg-[var(--surface-input-focus)] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface-footer)] px-5 py-4">
        <GulpDeleteButton
          label="Delete"
          size="md"
          onConfirmDelete={() => {
            onRemove(item.menuItemId);
            onClose();
          }}
        />

        <button
          type="button"
          onClick={() => {
            onSave(item.menuItemId, { spiceLevel, notes });
            onClose();
          }}
          className="cursor-pointer rounded-xl border border-[#d2ad68]/45 bg-gradient-to-r from-[#6e1824] to-[#932232] px-6 py-2.5 text-xs font-semibold tracking-[0.1em] text-[#fdf7ee] uppercase hover:from-[#821e2b] hover:to-[#ab2a3c]"
        >
          Save Changes
        </button>
      </div>
    </motion.div>
  );
}

export function DishEditModal({
  item,
  onClose,
  onSave,
  onRemove,
}: DishEditModalProps) {
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="edit-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <DishEditModalContent
            key={`${item.menuItemId}-${item.spiceLevel ?? ""}-${item.notes ?? ""}`}
            item={item}
            onClose={onClose}
            onSave={onSave}
            onRemove={onRemove}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
