"use client";

import { useEffect, useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} from "@/lib/api";
import { extractWishlistProductIds } from "@/lib/wishlist";

const wishlistStore = {
  token: "",
  productIds: [],
  initialized: false,
  promise: null,
  listeners: new Set(),
};

const notifyWishlistListeners = () => {
  wishlistStore.listeners.forEach((listener) => listener());
};

const setWishlistProductIds = (token, productIds) => {
  wishlistStore.token = token;
  wishlistStore.productIds = [...new Set(productIds.filter(Boolean))];
  wishlistStore.initialized = true;
  notifyWishlistListeners();
};

const resetWishlistStore = () => {
  wishlistStore.token = "";
  wishlistStore.productIds = [];
  wishlistStore.initialized = false;
  wishlistStore.promise = null;
  notifyWishlistListeners();
};

const ensureWishlistLoaded = async (token) => {
  if (!token) {
    resetWishlistStore();
    return [];
  }

  if (wishlistStore.token !== token) {
    wishlistStore.token = token;
    wishlistStore.productIds = [];
    wishlistStore.initialized = false;
    wishlistStore.promise = null;
    notifyWishlistListeners();
  }

  if (wishlistStore.initialized) {
    return wishlistStore.productIds;
  }

  if (!wishlistStore.promise) {
    wishlistStore.promise = getWishlist(token)
      .then((response) => {
        const productIds = extractWishlistProductIds(response);
        setWishlistProductIds(token, productIds);
        return productIds;
      })
      .finally(() => {
        wishlistStore.promise = null;
      });
  }

  return wishlistStore.promise;
};

const readProductId = (value) => {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  return value.toString();
};

export default function WishlistButton({
  productId,
  variant = "icon",
  className = "",
  disabled = false,
  onSuccess,
  onError,
}) {
  const { token, isLoading: isAuthLoading } = useAuth();
  const [wishlistProductIds, setLocalWishlistProductIds] = useState(
    wishlistStore.productIds
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isHydrating, setIsHydrating] = useState(false);

  const normalizedProductId = readProductId(productId);
  const isWishlisted =
    normalizedProductId && wishlistProductIds.includes(normalizedProductId);
  const isBusy = isLoading || isHydrating;

  useEffect(() => {
    const syncFromStore = () => {
      setLocalWishlistProductIds(wishlistStore.productIds);
    };

    wishlistStore.listeners.add(syncFromStore);
    syncFromStore();

    return () => {
      wishlistStore.listeners.delete(syncFromStore);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function hydrateWishlist() {
      try {
        setIsHydrating(true);
        await ensureWishlistLoaded(token);
      } catch (_wishlistError) {
        if (isMounted && wishlistStore.token === token) {
          setLocalWishlistProductIds([]);
        }
      } finally {
        if (isMounted) {
          setIsHydrating(false);
        }
      }
    }

    if (!token) {
      resetWishlistStore();
      setIsHydrating(false);
      return () => {
        isMounted = false;
      };
    }

    hydrateWishlist();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleClick = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!normalizedProductId || disabled || isBusy || isAuthLoading) {
      return;
    }

    if (!token) {
      onError?.("Login is required before you can save wishlist items.");
      return;
    }

    try {
      setIsLoading(true);

      const response = isWishlisted
        ? await removeFromWishlist(normalizedProductId, token)
        : await addToWishlist(normalizedProductId, token);
      const nextProductIds = extractWishlistProductIds(response);
      const nextIsWishlisted = nextProductIds.includes(normalizedProductId);

      setWishlistProductIds(token, nextProductIds);
      onSuccess?.(
        response.message ||
          (nextIsWishlisted
            ? "Product saved to wishlist."
            : "Product removed from wishlist."),
        nextIsWishlisted
      );
    } catch (wishlistError) {
      onError?.(
        wishlistError.message || "Unable to update your wishlist right now."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!normalizedProductId) {
    return null;
  }

  if (variant === "button") {
    return (
      <button
        onClick={handleClick}
        disabled={disabled || isBusy || isAuthLoading}
        className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-70 ${
          isWishlisted
            ? "border-text-primary bg-text-primary text-white hover:bg-accentHover"
            : "border-gray-200 bg-white text-text-primary hover:shadow-md"
        } ${className}`.trim()}
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {isBusy ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Saving
          </>
        ) : (
          <>
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
            {isWishlisted ? "Saved" : "Wishlist"}
          </>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isBusy || isAuthLoading}
      className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-all disabled:opacity-60 ${
        isWishlisted
          ? "bg-text-primary text-white"
          : "bg-white text-text-primary hover:bg-secondary"
      } ${className}`.trim()}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
    >
      {isBusy ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : (
        <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
      )}
    </button>
  );
}
