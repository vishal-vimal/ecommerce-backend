"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import WishlistButton from "@/components/WishlistButton";
import { formatPrice, normalizeProduct } from "@/lib/products";

export default function ProductCard({ product }) {
  const item = normalizeProduct(product);
  const { token } = useAuth();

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
            <WishlistButton productId={item.id} />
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
