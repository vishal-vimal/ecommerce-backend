"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Heart } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { addToWishlist, getWishlist, removeWishlistItem } from "@/lib/api";
import { formatPrice, normalizeProduct } from "@/lib/products";

export default function ProductCard({ product }) {
  const item = normalizeProduct(product);
  const { token } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setIsWishlisted(false);
      return;
    }

    let isMounted = true;

    async function checkWishlist() {
      try {
        const response = await getWishlist(token);
        const items = response?.wishlist?.items || [];
        const productIds = items.map((i) =>
          i?.product?._id?.toString?.() ||
          i?.product?.id?.toString?.() ||
          i?.product?.toString?.()
        );
        if (isMounted) {
          setIsWishlisted(productIds.includes(item.id));
        }
      } catch {
        if (isMounted) setIsWishlisted(false);
      }
    }

    checkWishlist();

    return () => {
      isMounted = false;
    };
  }, [token, item.id]);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!token || isLoading) return;

    setIsLoading(true);
    try {
      if (isWishlisted) {
        await removeWishlistItem(item.id, token);
        setIsWishlisted(false);
      } else {
        await addToWishlist({ productId: item.id }, token);
        setIsWishlisted(true);
      }
    } catch {
      // Silent fail - user can retry
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Link href={`/product/${item.id}`} className="block h-full">
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="market-card group h-full overflow-hidden rounded-2xl p-3"
      >
        <div className="relative aspect-[4/4.3] overflow-hidden rounded-xl bg-secondary">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-text-primary shadow-sm">
            {formatPrice(item.price)}
          </span>
          {token && (
            <button
              onClick={handleWishlistToggle}
              disabled={isLoading}
              className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-all disabled:opacity-60 ${
                isWishlisted
                  ? "bg-text-primary text-white"
                  : "bg-white text-text-primary hover:bg-secondary"
              }`}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
            </button>
          )}
        </div>

        <div className="space-y-3 pt-3">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-text-secondary">
              {item.category}
            </span>
            <span className="text-xs text-text-secondary">In stock</span>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-tight text-text-primary sm:text-base">
              {item.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-6 text-text-secondary">
              {item.description}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="text-xs font-medium text-text-secondary">
              Ready to ship
            </span>
            <span className="market-button-secondary rounded-xl px-3 py-2 text-xs font-medium">
              View details
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
