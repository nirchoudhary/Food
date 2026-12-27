"use client";

import { useId } from "react";

interface ShafeEmblemProps {
  className?: string;
  tone?: "gold" | "burgundy";
}

/**
 * Bespoke luxury dining emblem for "your Shafe":
 * a covered fine-dining cloche crowned with a warm evening sparkle.
 */
export function ShafeEmblem({
  className = "h-6 w-6",
  tone = "gold",
}: ShafeEmblemProps) {
  const gradId = useId().replace(/:/g, "");
  const isBurgundy = tone === "burgundy";

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`shafe-${gradId}`}
          x1="6"
          y1="4"
          x2="30"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          {isBurgundy ? (
            <>
              <stop offset="0%" stopColor="#932232" />
              <stop offset="55%" stopColor="#6e1824" />
              <stop offset="100%" stopColor="#9a6c24" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#f8e6b4" />
              <stop offset="48%" stopColor="#d2ad68" />
              <stop offset="100%" stopColor="#9b7236" />
            </>
          )}
        </linearGradient>
      </defs>

      {/* Delicate evening star sparkle hovering above the cloche */}
      <path
        d="M18 3.2L19.05 6.45L22.3 7.5L19.05 8.55L18 11.8L16.95 8.55L13.7 7.5L16.95 6.45L18 3.2Z"
        fill={`url(#shafe-${gradId})`}
      />

      {/* Cloche handle knop */}
      <circle
        cx="18"
        cy="14.2"
        r="1.45"
        fill={`url(#shafe-${gradId})`}
      />

      {/* Covered fine-dining dome */}
      <path
        d="M8.5 24.5C8.5 19.253 12.753 15 18 15C23.247 15 27.5 19.253 27.5 24.5"
        stroke={`url(#shafe-${gradId})`}
        strokeWidth="1.65"
        strokeLinecap="round"
      />

      {/* Subtle warm light reflection arc inside dome */}
      <path
        d="M12.2 21.8C12.8 19.6 14.3 18.2 16.2 17.7"
        stroke={`url(#shafe-${gradId})`}
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />

      {/* Serving tray base */}
      <path
        d="M5.5 25H30.5"
        stroke={`url(#shafe-${gradId})`}
        strokeWidth="1.65"
        strokeLinecap="round"
      />

      {/* Footed base hairline */}
      <path
        d="M10.5 27.6H25.5"
        stroke={`url(#shafe-${gradId})`}
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
    </svg>
  );
}
