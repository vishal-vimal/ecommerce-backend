"use client";

import { Star } from "lucide-react";

export default function RatingStars({
  value = 0,
  size = 16,
  className = "",
  activeClassName = "text-amber-500",
  inactiveClassName = "text-stone-300",
}) {
  const normalizedValue = Math.max(0, Math.min(5, Number(value) || 0));

  return (
    <div
      className={`flex items-center gap-1 ${className}`.trim()}
      aria-label={`${normalizedValue.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const fillRatio = Math.max(0, Math.min(1, normalizedValue - index));
        const iconStyle = { width: size, height: size };

        return (
          <span
            key={index}
            className="relative inline-flex shrink-0"
            style={iconStyle}
          >
            <Star className={inactiveClassName} style={iconStyle} />
            <span
              className={`absolute inset-0 overflow-hidden ${activeClassName}`}
              style={{ width: `${fillRatio * 100}%` }}
            >
              <Star className="fill-current" style={iconStyle} />
            </span>
          </span>
        );
      })}
    </div>
  );
}
