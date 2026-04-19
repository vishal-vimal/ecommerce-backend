"use client";

import { useState } from "react";

export default function StarRating({
  rating = 0,
  maxStars = 5,
  interactive = false,
  onChange,
}) {
  const [hoverRating, setHoverRating] = useState(0);
  const normalizedRating = Math.max(0, Math.min(maxStars, Number(rating) || 0));
  const displayRating = interactive && hoverRating > 0 ? hoverRating : normalizedRating;
  const ratingLabel = interactive ? displayRating : normalizedRating;

  return (
    <div
      className="flex flex-wrap items-center gap-3"
      aria-label={`${normalizedRating.toFixed(1)} out of ${maxStars} stars`}
    >
      <div className="flex items-center gap-1">
        {Array.from({ length: maxStars }).map((_, index) => {
          const starValue = index + 1;
          const fillRatio = Math.max(0, Math.min(1, displayRating - index));
          const commonStyle = {
            fontSize: "1.2rem",
            lineHeight: 1,
          };

          if (interactive) {
            const isActive = displayRating >= starValue;

            return (
              <button
                key={starValue}
                type="button"
                onMouseEnter={() => setHoverRating(starValue)}
                onMouseLeave={() => setHoverRating(0)}
                onFocus={() => setHoverRating(starValue)}
                onBlur={() => setHoverRating(0)}
                onClick={() => onChange?.(starValue)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border transition ${
                  isActive
                    ? "border-amber-200 bg-amber-50 text-amber-500"
                    : "border-gray-200 bg-white text-stone-300"
                }`}
                aria-label={`Rate ${starValue} out of ${maxStars}`}
              >
                <span aria-hidden="true" style={commonStyle}>
                  ★
                </span>
              </button>
            );
          }

          return (
            <span
              key={starValue}
              className="relative inline-flex h-5 w-5 shrink-0"
              aria-hidden="true"
            >
              <span
                className="absolute inset-0 text-stone-300"
                style={{
                  ...commonStyle,
                }}
              >
                ★
              </span>
              <span
                className="absolute inset-0 overflow-hidden text-amber-500"
                style={{
                  ...commonStyle,
                  width: `${fillRatio * 100}%`,
                }}
              >
                ★
              </span>
            </span>
          );
        })}
      </div>

      <span className="text-sm font-medium text-text-primary">
        {ratingLabel.toFixed(1)} / {maxStars}
      </span>
    </div>
  );
}
