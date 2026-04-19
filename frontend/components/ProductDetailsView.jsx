"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  LoaderCircle,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import ProductDetailsSkeleton from "@/components/ProductDetailsSkeleton";
import ReviewSection from "@/components/ReviewSection";
import StarRating from "@/components/StarRating";
import WishlistButton from "@/components/WishlistButton";
import {
  addToCart,
  getProductById,
  getProducts,
} from "@/lib/api";
import {
  formatPrice,
  normalizeProduct,
  pickRelatedProducts,
} from "@/lib/products";
import { EMPTY_REVIEW_SUMMARY } from "@/lib/reviews";

export default function ProductDetailsView({ productId }) {
  const { isLoading: isAuthLoading, token } = useAuth();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [cartMessage, setCartMessage] = useState("");
  const [cartState, setCartState] = useState("idle");
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [wishlistState, setWishlistState] = useState("idle");
  const [reviewSummary, setReviewSummary] = useState(EMPTY_REVIEW_SUMMARY);

  useEffect(() => {
    let isMounted = true;

    async function loadProductPage() {
      try {
        setIsLoading(true);
        setError("");
        setCartMessage("");
        setCartState("idle");
        setWishlistMessage("");
        setWishlistState("idle");
        setReviewSummary(EMPTY_REVIEW_SUMMARY);

        const [productResponse, productsResponse] = await Promise.all([
          getProductById(productId),
          getProducts(),
        ]);

        if (!isMounted) {
          return;
        }

        setProduct(normalizeProduct(productResponse));
        setAllProducts(
          Array.isArray(productsResponse)
            ? productsResponse.map((item) => normalizeProduct(item))
            : []
        );
      } catch (loadError) {
        if (isMounted) {
          setProduct(null);
          setAllProducts([]);
          setError(
            loadError.message || "Unable to load this product right now. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProductPage();

    return () => {
      isMounted = false;
    };
  }, [productId, reloadKey]);

  const relatedProducts = useMemo(
    () => (product ? pickRelatedProducts(product, allProducts, 4) : []),
    [allProducts, product]
  );

  const updateQuantity = (nextQuantity) => {
    setQuantity(Math.max(1, nextQuantity));
    setCartMessage("");
    setCartState("idle");
  };

  const handleCartAction = async (mode) => {
    if (!product) {
      return;
    }

    if (!token) {
      setCartState("error");
      setCartMessage("Login is required before cart actions can be completed.");
      return;
    }

    try {
      setCartState("pending");
      setCartMessage("");

      await addToCart(
        {
          productId: product.id,
          quantity,
        },
        token
      );

      setCartState("success");
      setCartMessage(
        mode === "buy"
          ? "Added to cart. Continue into checkout when you are ready."
          : "Product added to cart successfully."
      );
    } catch (cartError) {
      setCartState("error");
      setCartMessage(cartError.message || "Unable to complete this action right now.");
    }
  };

  if (isLoading) {
    return (
      <>
        <Navbar />
        <ProductDetailsSkeleton />
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-background text-text-primary">
        <Navbar />
        <main className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-16 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-text-secondary transition hover:text-text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to homepage
          </Link>

          <div className="w-full rounded-[32px] border border-red-100 bg-red-50/70 p-8">
            <div className="flex items-start gap-4">
              <AlertCircle className="mt-1 h-6 w-6 shrink-0 text-red-600" />
              <div>
                <p className="text-lg font-semibold text-red-900">
                  Product details are unavailable
                </p>
                <p className="mt-2 text-sm leading-7 text-red-700">
                  {error || "We could not find the product you requested."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => setReloadKey((value) => value + 1)}
                className="market-button-secondary border-red-200 bg-white"
              >
                Try again
              </button>
              <Link href="/" className="market-button">
                Continue shopping
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />

      <main className="pb-20">
        <section className="border-b border-gray-200 bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)]">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-text-secondary transition hover:text-text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to homepage
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="overflow-hidden rounded-[32px] border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="overflow-hidden rounded-[24px] bg-secondary">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="aspect-[4/4.5] h-full w-full object-cover"
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="self-center"
              >
                <span className="inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                  {product.category}
                </span>
                <h1 className="mt-4 text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl">
                  {product.name}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                  <StarRating rating={reviewSummary.averageRating} />
                  <span>{reviewSummary.reviewCount} reviews</span>
                </div>

                <p className="mt-4 text-3xl font-semibold text-text-primary">
                  {formatPrice(product.price)}
                </p>
                <p className="mt-5 max-w-2xl text-sm leading-8 text-text-secondary sm:text-base">
                  {product.description}
                </p>

                <div className="mt-8 rounded-[28px] border border-gray-200 bg-secondary/60 p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Quantity
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <div className="inline-flex items-center rounded-2xl border border-gray-200 bg-white p-1 shadow-sm">
                      <button
                        onClick={() => updateQuantity(quantity - 1)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-text-primary transition hover:bg-secondary"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-12 text-center text-sm font-semibold text-text-primary">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(quantity + 1)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-text-primary transition hover:bg-secondary"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="text-sm text-text-secondary">
                      Subtotal:{" "}
                      <span className="font-semibold text-text-primary">
                        {formatPrice(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <button
                    onClick={() => handleCartAction("cart")}
                    disabled={cartState === "pending"}
                    className="market-button h-12 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {cartState === "pending" ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Adding
                      </>
                    ) : (
                      "Add to Cart"
                    )}
                  </button>
                  <WishlistButton
                    productId={product.id}
                    variant="button"
                    disabled={isAuthLoading}
                    onSuccess={(message) => {
                      setWishlistState("success");
                      setWishlistMessage(message);
                    }}
                    onError={(message) => {
                      setWishlistState("error");
                      setWishlistMessage(message);
                    }}
                  />
                  <button
                    onClick={() => handleCartAction("buy")}
                    disabled={cartState === "pending"}
                    className="market-button-secondary h-12 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    Buy Now
                  </button>
                </div>

                {cartMessage ? (
                  <div
                    className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                      cartState === "error"
                        ? "border border-red-100 bg-red-50 text-red-700"
                        : "border border-emerald-100 bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {cartMessage}
                  </div>
                ) : null}

                {wishlistMessage ? (
                  <div
                    className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                      wishlistState === "error"
                        ? "border border-red-100 bg-red-50 text-red-700"
                        : "border border-emerald-100 bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {wishlistMessage}
                  </div>
                ) : null}

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[24px] border border-gray-200 bg-white p-4 shadow-sm">
                    <Truck className="h-5 w-5 text-text-primary" />
                    <p className="mt-3 text-sm font-semibold text-text-primary">
                      Fast dispatch
                    </p>
                    <p className="mt-1 text-sm leading-6 text-text-secondary">
                      Orders are prepared quickly and packed in a premium white presentation.
                    </p>
                  </div>
                  <div className="rounded-[24px] border border-gray-200 bg-white p-4 shadow-sm">
                    <ShieldCheck className="h-5 w-5 text-text-primary" />
                    <p className="mt-3 text-sm font-semibold text-text-primary">
                      Secure ordering
                    </p>
                    <p className="mt-1 text-sm leading-6 text-text-secondary">
                      Wishlist, reviews, cart, and checkout all respect your existing authenticated flow.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
        <ReviewSection productId={product.id} onSummaryChange={setReviewSummary} />

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Related Products
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                Similar picks from the same premium catalog.
              </h2>
            </div>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[28px] border border-gray-200 bg-secondary/70 p-6 text-sm text-text-secondary">
              Add related product ids in the backend or more items in the same category to enrich this section.
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
