"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, LoaderCircle, ShoppingBag, Trash2 } from "lucide-react";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import { useAuth } from "@/components/AuthProvider";
import {
  getWishlist,
  moveWishlistItemToCart,
  removeWishlistItem,
} from "@/lib/api";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/lib/products";

export default function WishlistPage() {
  const { token } = useAuth();
  const [wishlistData, setWishlistData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [activeProductId, setActiveProductId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadWishlist() {
      try {
        setIsLoading(true);
        setError("");
        const response = await getWishlist(token);

        if (isMounted) {
          setWishlistData(response);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load your wishlist.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadWishlist();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  const items = wishlistData?.wishlist?.items || [];

  const handleRemove = async (productId) => {
    try {
      setActiveProductId(productId);
      setActionError("");
      setActionMessage("");
      const response = await removeWishlistItem(productId, token);
      setWishlistData(response);
      setActionMessage(response.message || "Product removed from wishlist.");
    } catch (actionLoadError) {
      setActionError(
        actionLoadError.message || "Unable to remove this item right now."
      );
    } finally {
      setActiveProductId("");
    }
  };

  const handleMoveToCart = async (productId) => {
    try {
      setActiveProductId(productId);
      setActionError("");
      setActionMessage("");
      const response = await moveWishlistItemToCart(productId, token);
      setWishlistData(response);
      setActionMessage(response.message || "Product moved to cart.");
    } catch (actionLoadError) {
      setActionError(
        actionLoadError.message || "Unable to move this item to cart right now."
      );
    } finally {
      setActiveProductId("");
    }
  };

  return (
    <ProtectedPageShell
      eyebrow="My Wishlist"
      title="Your saved picks, ready whenever you are."
      description="Keep premium finds in one clean list, remove them anytime, or move them straight into checkout-ready cart flow."
    >
      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="market-card animate-pulse rounded-[32px] p-6">
              <div className="grid gap-5 sm:grid-cols-[7.5rem_1fr]">
                <div className="aspect-[4/4.4] rounded-[24px] bg-secondary" />
                <div>
                  <div className="h-4 w-24 rounded-full bg-secondary" />
                  <div className="mt-4 h-8 w-2/3 rounded-full bg-secondary" />
                  <div className="mt-4 h-16 rounded-[24px] bg-secondary" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-8 text-sm text-text-secondary">
          <p>Your wishlist is empty right now. Save products from any product detail page and they will appear here.</p>
          <Link href="/products" className="market-button mt-5">
            Continue browsing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {actionError ? (
            <div className="rounded-[24px] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {actionError}
            </div>
          ) : null}

          {actionMessage ? (
            <div className="rounded-[24px] border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {actionMessage}
            </div>
          ) : null}

          {items.map((item, index) => {
            const product = item.product || {};
            const productId =
              product._id?.toString?.() || product.id?.toString?.() || `${index}`;
            const isActing = activeProductId === productId;

            return (
              <article
                key={`${productId}-${index}`}
                className="market-card rounded-[32px] p-5 sm:p-6"
              >
                <div className="grid gap-5 sm:grid-cols-[7.5rem_1fr]">
                  <Link
                    href={`/product/${productId}`}
                    className="overflow-hidden rounded-[24px] bg-secondary"
                  >
                    <img
                      src={product.image || FALLBACK_PRODUCT_IMAGE}
                      alt={product.name || "Product image"}
                      className="aspect-[4/4.4] h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                          <Heart className="h-4 w-4" />
                          {product.category || "Saved item"}
                        </p>
                        <Link href={`/product/${productId}`}>
                          <h2 className="mt-2 text-xl font-semibold tracking-tight text-text-primary">
                            {product.name || "Product"}
                          </h2>
                        </Link>
                        <p className="mt-2 text-sm leading-7 text-text-secondary">
                          {product.description || "Premium item saved to your wishlist."}
                        </p>
                      </div>

                      <p className="text-lg font-semibold text-text-primary">
                        {formatPrice(product.price)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className="text-sm text-text-secondary">
                        Saved for later, ready to move whenever you want.
                      </p>

                      <div className="flex flex-wrap items-center gap-3">
                        {isActing ? (
                          <span className="inline-flex items-center gap-2 text-sm text-text-secondary">
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Updating
                          </span>
                        ) : null}

                        <button
                          onClick={() => handleMoveToCart(productId)}
                          disabled={isActing}
                          className="market-button gap-2 px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          Move to cart
                        </button>
                        <button
                          onClick={() => handleRemove(productId)}
                          disabled={isActing}
                          className="market-button-secondary gap-2 px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </ProtectedPageShell>
  );
}
