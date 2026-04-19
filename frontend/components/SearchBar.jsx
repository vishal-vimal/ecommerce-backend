"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock3, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

const buildSearchUrl = (destination, searchValue) => {
  const params = new URLSearchParams();

  if (searchValue.trim()) {
    params.set("search", searchValue.trim());
  }

  const queryString = params.toString();
  return queryString ? `${destination}?${queryString}` : destination;
};

const normalizeRecentSearch = (item) => {
  if (typeof item === "string") {
    return {
      id: item,
      query: item,
    };
  }

  return {
    id: item?._id?.toString?.() || item?.id?.toString?.() || "",
    query: item?.query || "",
  };
};

export default function SearchBar({
  initialValue = "",
  placeholder = "Search handmade gifts, art, jewellery...",
  destination = "/products",
  onSearch,
  recentSearches = [],
  enableRecentSearches = false,
  onDeleteRecentSearch,
  inputClassName = "",
  containerClassName = "",
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);

  const suggestions = useMemo(
    () =>
      recentSearches
        .map((item) => normalizeRecentSearch(item))
        .filter((item) => item.id && item.query)
        .slice(0, 8),
    [recentSearches]
  );

  const shouldShowRecentSearches =
    enableRecentSearches &&
    isFocused &&
    !value.trim() &&
    suggestions.length > 0;

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const submitSearch = (searchValue) => {
    const nextValue = searchValue.trim();
    setIsFocused(false);

    if (onSearch) {
      onSearch(nextValue);
      return;
    }

    router.push(buildSearchUrl(destination, nextValue));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitSearch(value);
  };

  const handleSuggestionSelect = (query) => {
    setValue(query);
    submitSearch(query);
  };

  return (
    <div className="relative">
      <form
        onSubmit={handleSubmit}
        className={`market-input flex h-12 items-center gap-3 px-4 shadow-sm ${containerClassName}`.trim()}
      >
        <button
          type="submit"
          aria-label="Search"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition hover:bg-secondary hover:text-text-primary"
        >
          <Search className="h-4 w-4" />
        </button>
        <input
          type="text"
          value={value}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          className={`h-full w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-secondary ${inputClassName}`.trim()}
        />
      </form>

      {shouldShowRecentSearches ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.75rem)] z-20 rounded-[24px] border border-gray-200 bg-white p-3 shadow-lg">
          <div className="flex items-center gap-2 px-2 pb-2 text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
            <Clock3 className="h-4 w-4" />
            Recent searches
          </div>

          <div className="space-y-1">
            {suggestions.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 rounded-2xl px-2 py-1 transition hover:bg-secondary"
              >
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSuggestionSelect(item.query)}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-2 text-left text-sm text-text-primary"
                >
                  <Clock3 className="h-4 w-4 shrink-0 text-text-secondary" />
                  <span className="truncate">{item.query}</span>
                </button>

                {onDeleteRecentSearch ? (
                  <button
                    type="button"
                    aria-label={`Delete ${item.query}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onDeleteRecentSearch(item.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-text-secondary transition hover:bg-white hover:text-text-primary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
