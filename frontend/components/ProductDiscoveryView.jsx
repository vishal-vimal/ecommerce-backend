"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { AlertCircle, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import SearchBar from "@/components/SearchBar";
import SectionTitle from "@/components/SectionTitle";
import {
  deleteSearchEntry,
  getProducts,
  getSearchHistory,
  saveSearchQuery,
} from "@/lib/api";
import { normalizeProduct } from "@/lib/products";

const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: Low to high" },
  { value: "price_desc", label: "Price: High to low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
];

const readNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : "";
};

export default function ProductDiscoveryView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, token } = useAuth();
  const [isPending, startTransition] = useTransition();

  const [products, setProducts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "newest";

  useEffect(() => {
    let isMounted = true;

    async function loadCatalog() {
      try {
        const response = await getProducts();

        if (isMounted) {
          setCatalog(Array.isArray(response) ? response.map(normalizeProduct) : []);
        }
      } catch (_catalogError) {
        if (isMounted) {
          setCatalog([]);
        }
      }
    }

    loadCatalog();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadSearchHistory() {
      try {
        const response = await getSearchHistory(token);

        if (isMounted) {
          setSearchHistory(Array.isArray(response) ? response : []);
        }
      } catch (_historyError) {
        if (isMounted) {
          setSearchHistory([]);
        }
      }
    }

    if (isAuthenticated && token) {
      loadSearchHistory();
    } else {
      setSearchHistory([]);
    }

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, token]);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setError("");

        const response = await getProducts({
          search,
          category,
          minPrice,
          maxPrice,
          sort,
        });

        if (isMounted) {
          setProducts(Array.isArray(response) ? response.map(normalizeProduct) : []);
        }
      } catch (loadError) {
        if (isMounted) {
          setProducts([]);
          setError(loadError.message || "Unable to load products right now.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [search, category, minPrice, maxPrice, sort]);

  const categories = useMemo(() => {
    const values = catalog
      .map((product) => product.category)
      .filter((value) => value && value !== "Curated pick");

    return [...new Set(values)].sort((left, right) => left.localeCompare(right));
  }, [catalog]);

  const priceRange = useMemo(() => {
    if (catalog.length === 0) {
      return {
        min: 0,
        max: 10000,
      };
    }

    const prices = catalog.map((product) => Number(product.price || 0));
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [catalog]);

  const hasActiveFilters = Boolean(
    search || category || minPrice || maxPrice || (sort && sort !== "newest")
  );

  const updateQueryParams = (updates) => {
    const nextParams = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        nextParams.delete(key);
      } else {
        nextParams.set(key, String(value));
      }
    });

    const queryString = nextParams.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  };

  const clearFilters = () => {
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  const handleSearchSubmit = async (value) => {
    const nextValue = value.trim();

    if (isAuthenticated && token && nextValue) {
      try {
        const response = await saveSearchQuery(nextValue, token);
        const nextEntry = response?.data;
        const nextEntryId =
          nextEntry?._id?.toString?.() || nextEntry?.id?.toString?.() || "";

        if (nextEntryId) {
          setSearchHistory((current) => {
            const nextEntries = current.filter((item) => {
              const itemId = item?._id?.toString?.() || item?.id?.toString?.() || "";
              const itemQuery = item?.query?.trim?.().toLowerCase?.() || "";

              return itemId !== nextEntryId && itemQuery !== nextValue.toLowerCase();
            });

            return [nextEntry, ...nextEntries];
          });
        }
      } catch (_saveHistoryError) {
        // Search should continue even if history persistence fails.
      }
    }

    updateQueryParams({ search: nextValue });
  };

  const handleDeleteSearchEntry = async (id) => {
    try {
      await deleteSearchEntry(id, token);
      setSearchHistory((current) =>
        current.filter((item) => {
          const itemId = item?._id?.toString?.() || item?.id?.toString?.() || "";
          return itemId !== id;
        })
      );
    } catch (_deleteHistoryError) {
      // Deleting a suggestion should not block search interactions.
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />

      <main className="pb-20">
        <section className="border-b border-gray-200 bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <SectionTitle
              eyebrow="Product Discovery"
              title="Search, filter, and sort the premium catalog in real time."
              description="Use search, category, price range, and sorting controls powered by URL query params and the live backend API."
            />

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
              <SearchBar
                initialValue={search}
                onSearch={handleSearchSubmit}
                recentSearches={searchHistory}
                enableRecentSearches={isAuthenticated}
                onDeleteRecentSearch={handleDeleteSearchEntry}
                placeholder="Search products, categories, or gift ideas..."
                containerClassName="h-14 rounded-[22px]"
              />

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="market-card rounded-[22px] p-4">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Category
                  </span>
                  <select
                    value={category}
                    onChange={(event) => updateQueryParams({ category: event.target.value })}
                    className="mt-3 w-full bg-transparent text-sm text-text-primary outline-none"
                  >
                    <option value="">All categories</option>
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="market-card rounded-[22px] p-4">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Min Price
                  </span>
                  <input
                    type="number"
                    min={priceRange.min}
                    max={priceRange.max}
                    value={minPrice}
                    onChange={(event) =>
                      updateQueryParams({ minPrice: readNumber(event.target.value) })
                    }
                    className="mt-3 w-full bg-transparent text-sm text-text-primary outline-none"
                    placeholder={`${priceRange.min}`}
                  />
                </label>

                <label className="market-card rounded-[22px] p-4 sm:col-span-2 lg:col-span-1">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Max Price
                  </span>
                  <input
                    type="number"
                    min={priceRange.min}
                    max={priceRange.max}
                    value={maxPrice}
                    onChange={(event) =>
                      updateQueryParams({ maxPrice: readNumber(event.target.value) })
                    }
                    className="mt-3 w-full bg-transparent text-sm text-text-primary outline-none"
                    placeholder={`${priceRange.max}`}
                  />
                </label>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="market-card inline-flex items-center gap-3 rounded-[22px] px-4 py-3">
                <SlidersHorizontal className="h-4 w-4 text-text-secondary" />
                <select
                  value={sort}
                  onChange={(event) => updateQueryParams({ sort: event.target.value })}
                  className="bg-transparent text-sm text-text-primary outline-none"
                >
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              {hasActiveFilters ? (
                <button
                  onClick={clearFilters}
                  className="market-button-secondary rounded-[22px] px-4 py-3"
                >
                  <X className="h-4 w-4" />
                  Clear filters
                </button>
              ) : null}

              {isPending ? (
                <span className="text-sm text-text-secondary">Updating results...</span>
              ) : null}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Results
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                {isLoading ? "Loading products..." : `${products.length} products found`}
              </h2>
            </div>
          </div>

          {error ? (
            <div className="mt-6 flex items-start gap-3 rounded-[28px] border border-red-100 bg-red-50/70 p-5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold text-red-900">Could not load products</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {isLoading
              ? Array.from({ length: 8 }).map((_, index) => (
                  <ProductCardSkeleton key={index} />
                ))
              : products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>

          {!isLoading && !error && products.length === 0 ? (
            <div className="mt-8 rounded-[32px] border border-gray-200 bg-secondary/70 p-8 text-center">
              <p className="text-lg font-semibold text-text-primary">
                No products matched your filters
              </p>
              <p className="mt-3 text-sm leading-7 text-text-secondary">
                Try adjusting the search term, broadening the price range, or clearing the active filters.
              </p>
              <button onClick={clearFilters} className="market-button mt-6">
                Reset discovery
              </button>
            </div>
          ) : null}
        </section>
      </main>

      <Footer />
    </div>
  );
}
