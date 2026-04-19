"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Minus, Plus, Trash2 } from "lucide-react";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/components/AuthProvider";
import {
  getCart,
  removeCartItem,
  updateCartQuantity,
} from "@/lib/api";
import { FALLBACK_PRODUCT_IMAGE, formatPrice } from "@/lib/products";

export default function CartPage() {
  const { token } = useAuth();
  const [cartData, setCartData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [activeItemId, setActiveItemId] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadCart() {
      try {
        setIsLoading(true);
        setError("");
        const response = await getCart(token);

        if (isMounted) {
          setCartData(response);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load your cart.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadCart();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  const items = cartData?.cart?.items || [];
  const recommendations = cartData?.recommendations || [];

  const subtotal = useMemo(
    () =>
      items.reduce((total, item) => {
        const price = Number(item.product?.price || 0);
        const quantity = Number(item.quantity || 0);
        return total + price * quantity;
      }, 0),
    [items]
  );

  const refreshCart = async () => {
    const response = await getCart(token);
    setCartData(response);
  };

  const handleQuantityChange = async (productId, nextQuantity) => {
    if (nextQuantity < 1) {
      return;
    }

    try {
      setActiveItemId(productId);
      setActionError("");
      await updateCartQuantity(productId, nextQuantity, token);
      await refreshCart();
    } catch (actionLoadError) {
      setActionError(
        actionLoadError.message || "Unable to update item quantity right now."
      );
    } finally {
      setActiveItemId("");
    }
  };

  const handleRemove = async (productId) => {
    try {
      setActiveItemId(productId);
      setActionError("");
      await removeCartItem(productId, token);
      await refreshCart();
    } catch (actionLoadError) {
      setActionError(
        actionLoadError.message || "Unable to remove this item right now."
      );
    } finally {
      setActiveItemId("");
    }
  };

  return (
    <ProtectedPageShell
      eyebrow="My Cart"
      title="Review your saved picks before checkout."
      description="Your cart is now fully connected to the backend with quantity updates, item removal, subtotal calculation, and a live checkout path."
    >
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-32 rounded-full bg-secondary" />
            <div className="mt-6 space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-28 rounded-[24px] bg-secondary" />
              ))}
            </div>
          </div>
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-24 rounded-full bg-secondary" />
            <div className="mt-6 h-48 rounded-[24px] bg-secondary" />
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-8 text-sm text-text-secondary">
          Your cart is empty right now. Add products from the homepage or product details page to see them here.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {actionError ? (
              <div className="rounded-[24px] border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                {actionError}
              </div>
            ) : null}

            {items.map((item, index) => {
              const product = item.product || {};
              const productId = product._id || `${index}`;
              const isActing = activeItemId === productId;
              const lineTotal =
                Number(product.price || 0) * Number(item.quantity || 0);

              return (
                <article
                  key={`${productId}-${index}`}
                  className="market-card rounded-[32px] p-5 sm:p-6"
                >
                  <div className="grid gap-5 sm:grid-cols-[7.5rem_1fr]">
                    <div className="overflow-hidden rounded-[24px] bg-secondary">
                      <img
                        src={product.image || FALLBACK_PRODUCT_IMAGE}
                        alt={product.name || "Product image"}
                        className="aspect-[4/4.4] h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                            {product.category || "Curated pick"}
                          </p>
                          <h2 className="mt-2 text-xl font-semibold tracking-tight text-text-primary">
                            {product.name || "Product"}
                          </h2>
                          <p className="mt-2 text-sm leading-7 text-text-secondary">
                            {product.description || "Premium item added to your cart."}
                          </p>
                        </div>
                        <p className="text-lg font-semibold text-text-primary">
                          {formatPrice(lineTotal)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="inline-flex items-center rounded-2xl border border-gray-200 bg-white p-1 shadow-sm">
                          <button
                            onClick={() =>
                              handleQuantityChange(productId, Number(item.quantity || 1) - 1)
                            }
                            disabled={isActing}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-text-primary transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="min-w-12 text-center text-sm font-semibold text-text-primary">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleQuantityChange(productId, Number(item.quantity || 1) + 1)
                            }
                            disabled={isActing}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-text-primary transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          {isActing ? (
                            <span className="inline-flex items-center gap-2 text-sm text-text-secondary">
                              <LoaderCircle className="h-4 w-4 animate-spin" />
                              Updating
                            </span>
                          ) : null}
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

          <aside className="market-card rounded-[32px] p-8">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
              Order Summary
            </p>
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-sm text-text-secondary">
                <span>Items</span>
                <span>{items.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-text-secondary">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-text-secondary">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm text-text-secondary">Estimated total</p>
                <p className="text-2xl font-semibold tracking-tight text-text-primary">
                  {formatPrice(subtotal)}
                </p>
              </div>
            </div>

            <Link href="/checkout" className="market-button mt-6 w-full">
              Proceed to checkout
            </Link>
          </aside>
        </div>
      )}

      {recommendations.length > 0 ? (
        <div className="mt-10">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
            Recommended for you
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {recommendations.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        </div>
      ) : null}
    </ProtectedPageShell>
  );
}
