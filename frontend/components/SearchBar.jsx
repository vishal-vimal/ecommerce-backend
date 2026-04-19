"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";

const buildSearchUrl = (destination, searchValue) => {
  const params = new URLSearchParams();

  if (searchValue.trim()) {
    params.set("search", searchValue.trim());
  }

  const queryString = params.toString();
  return queryString ? `${destination}?${queryString}` : destination;
};

export default function SearchBar({
  initialValue = "",
  placeholder = "Search handmade gifts, art, jewellery...",
  destination = "/products",
  onSearch,
  inputClassName = "",
  containerClassName = "",
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (onSearch) {
      onSearch(value);
      return;
    }

    router.push(buildSearchUrl(destination, value));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`market-input flex h-12 items-center gap-3 px-4 shadow-sm ${containerClassName}`.trim()}
    >
      <Search className="h-4 w-4 text-text-secondary" />
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className={`h-full w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-secondary ${inputClassName}`.trim()}
      />
      <button type="submit" className="sr-only">
        Search
      </button>
    </form>
  );
}
