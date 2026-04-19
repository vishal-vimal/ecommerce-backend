"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Heart,
  LoaderCircle,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import ProductDetailsSkeleton from "@/components/ProductDetailsSkeleton";
import RatingStars from "@/components/RatingStars";
import {
  addToCart,
  addToWishlist,
  getProductById,
  getProductReviews,
  getProducts,
  getWishlist,
  removeWishlistItem,
  submitProductReview,
} from "@/lib/api";
import {
  formatPrice,
  normalizeProduct,
  pickRelatedProducts,
} from "@/lib/products";

const EMPTY_REVIEW_SUMMARY = {
  averageRating: 0,
  reviewCount: 0,
  distribution: [5, 4, 3, 2, 1].map((rating) => ({ rating, count: 0 })),
};

const normalizeReviewsData = (payload = {}) => ({
  reviews: Array.isArray(payload.reviews) ? payload.reviews : [],
  summary: {
    averageRating: Number.isFinite(Number(payload.summary?.averageRating))
      ? Number(payload.summary.averageRating)
      : 0,
    reviewCount: Number.isFinite(Number(payload.summary?.reviewCount))
      ? Number(payload.summary.reviewCount)
      : 0,
    distribution: Array.isArray(payload.summary?.distribution)
      ? payload.summary.distribution
      : EMPTY_REVIEW_SUMMARY.distribution,
  },
});

const extractWishlistProductIds = (payload) =>
  Array.isArray(payload?.wishlist?.items)
    ? payload.wishlist.items
        .map((item) =>
          item?.product?._id?.toString?.() ||
          item?.product?.id?.toString?.() ||
          item?.product?.toString?.() ||
          ""
        )
        .filter(Boolean)
    : [];

const formatReviewDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export default function ProductDetailsView({ productId }) {
  const { isAuthenticated, isLoading: isAuthLoading, token, user } = useAuth();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [cartMessage, setCartMessage] = useState("");
  const [cartState, setCartState] = useState("idle");
  const [wishlistProductIds, setWishlistProductIds] = useState([]);
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [wishlistState, setWishlistState] = useState("idle");
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [reviewsData, setReviewsData] = useState(normalizeReviewsData());
  const [reviewsError, setReviewsError] = useState("");
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: "",
  });
  const [reviewSubmitState, setReviewSubmitState] = useState("idle");
  const [reviewSubmitMessage, setReviewSubmitMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProductPage() {
      try {
        setIsLoading(true);
        setError("");
        setCartMessage("");
        setCartState("idle");
        setReviewsError("");
        setReviewSubmitState("idle");
        setReviewSubmitMessage("");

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

        try {
          const reviewsResponse = await getProductReviews(productId);

          if (isMounted) {
            setReviewsData(normalizeReviewsData(reviewsResponse));
          }
        } catch (reviewsLoadError) {
          if (isMounted) {
            setReviewsData(normalizeReviewsData());
            setReviewsError(
              reviewsLoadError.message || "Reviews are unavailable right now."
            );
          }
        }
      } catch (loadError) {
        if (isMounted) {
          setProduct(null);
          setAllProducts([]);
          setReviewsData(normalizeReviewsData());
          setReviewsError("");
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

  useEffect(() => {
    let isMounted = true;

    async function loadWishlist() {
      try {
        setIsWishlistLoading(true);
        const response = await getWishlist(token);

        if (isMounted) {
          setWishlistProductIds(extractWishlistProductIds(response));
        }
      } catch (_wishlistError) {
        if (isMounted) {
          setWishlistProductIds([]);
        }
      } finally {
        if (isMounted) {
          setIsWishlistLoading(false);
        }
      }
    }

    if (!token) {
      setWishlistProductIds([]);
      setIsWishlistLoading(false);
      return;
    }

    loadWishlist();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const relatedProducts = useMemo(
    () => (product ? pickRelatedProducts(product, allProducts, 4) : []),
    [allProducts, product]
  );

  const ownReview = reviewsData.reviews.find(
    (review) => review.user?.id && review.user.id === user?.id
  );
  const isWishlisted = product ? wishlistProductIds.includes(product.id) : false;
  const maxDistributionCount = Math.max(
    1,
    ...reviewsData.summary.distribution.map((entry) => entry.count)
  );

  useEffect(() => {
    if (ownReview) {
      setReviewForm({
        rating: ownReview.rating,
        comment: ownReview.comment,
      });
      return;
    }

    setReviewForm({
      rating: 5,
      comment: "",
    });
  }, [ownReview?.comment, ownReview?.id, ownReview?.rating, user?.id]);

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

  const handleWishlistToggle = async () => {
    if (!product) {
      return;
    }

    if (!token) {
      setWishlistState("error");
      setWishlistMessage("Login is required before you can save wishlist items.");
      return;
    }

    try {
      setIsWishlistLoading(true);
      setWishlistState("pending");
      setWishlistMessage("");

      const response = isWishlisted
        ? await removeWishlistItem(product.id, token)
        : await addToWishlist({ productId: product.id }, token);

      setWishlistProductIds(extractWishlistProductIds(response));
      setWishlistState("success");
      setWishlistMessage(
        response.message ||
          (isWishlisted
            ? "Product removed from wishlist."
            : "Product saved to wishlist.")
      );
    } catch (wishlistError) {
      setWishlistState("error");
      setWishlistMessage(
        wishlistError.message || "Unable to update your wishlist right now."
      );
    } finally {
      setIsWishlistLoading(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();

    if (!product) {
      return;
    }

    if (!token) {
      setReviewSubmitState("error");
      setReviewSubmitMessage("Login is required before submitting a review.");
      return;
    }

    if (!reviewForm.comment.trim()) {
      setReviewSubmitState("error");
      setReviewSubmitMessage("Please add a short comment before submitting your review.");
      return;
    }

    try {
      setReviewSubmitState("pending");
      setReviewSubmitMessage("");

      const response = await submitProductReview(
        product.id,
        {
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
        },
        token
      );

      setReviewsData(normalizeReviewsData(response));
      setReviewSubmitState("success");
      setReviewSubmitMessage(response.message || "Your review has been saved.");
    } catch (submitError) {
      setReviewSubmitState("error");
      setReviewSubmitMessage(
        submitError.message || "Unable to submit your review right now."
      );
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
                  <RatingStars value={reviewsData.summary.averageRating} size={18} />
                  <span className="font-medium text-text-primary">
                    {reviewsData.summary.averageRating.toFixed(1)}
                  </span>
                  <span>{reviewsData.summary.reviewCount} reviews</span>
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
                  <button
                    onClick={handleWishlistToggle}
                    disabled={isWishlistLoading || isAuthLoading}
                    className={`inline-flex h-12 items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-70 ${
                      isWishlisted
                        ? "border-text-primary bg-text-primary text-white hover:bg-accentHover"
                        : "border-gray-200 bg-white text-text-primary hover:shadow-md"
                    }`}
                  >
                    {isWishlistLoading ? (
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

        <section className="border-b border-gray-200 bg-[linear-gradient(180deg,#fcfcfb_0%,#ffffff_100%)]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                  Customer Reviews
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                  Honest feedback from verified shoppers.
                </h2>
              </div>
            </div>

            {reviewsError ? (
              <div className="mt-8 rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
                {reviewsError}
              </div>
            ) : null}

            <div className="mt-8 grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
              <aside className="market-card rounded-[32px] p-6 sm:p-8">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                  Average rating
                </p>
                <div className="mt-4 flex items-end gap-4">
                  <span className="text-5xl font-semibold tracking-tight text-text-primary">
                    {reviewsData.summary.averageRating.toFixed(1)}
                  </span>
                  <div className="pb-2">
                    <RatingStars value={reviewsData.summary.averageRating} size={20} />
                    <p className="mt-2 text-sm text-text-secondary">
                      Based on {reviewsData.summary.reviewCount} customer reviews
                    </p>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  {reviewsData.summary.distribution.map((entry) => (
                    <div key={entry.rating} className="flex items-center gap-3">
                      <div className="flex w-12 items-center gap-1 text-sm text-text-secondary">
                        <span>{entry.rating}</span>
                        <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
                      </div>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-text-primary transition-all"
                          style={{
                            width: `${(entry.count / maxDistributionCount) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="w-8 text-right text-sm text-text-secondary">
                        {entry.count}
                      </span>
                    </div>
                  ))}
                </div>
              </aside>

              <div className="space-y-6">
                <section className="market-card rounded-[32px] p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                        Write a review
                      </p>
                      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">
                        Share your experience with this product.
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-text-secondary">
                        One review per product. Submitting again updates your previous rating and comment.
                      </p>
                    </div>
                    {ownReview ? (
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                        Editing your review
                      </span>
                    ) : null}
                  </div>

                  {isAuthenticated ? (
                    <form onSubmit={handleReviewSubmit} className="mt-6 space-y-5">
                      <div>
                        <p className="text-sm font-medium text-text-primary">Your rating</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {[1, 2, 3, 4, 5].map((ratingValue) => {
                            const isActive = reviewForm.rating >= ratingValue;

                            return (
                              <button
                                key={ratingValue}
                                type="button"
                                onClick={() =>
                                  setReviewForm((current) => ({
                                    ...current,
                                    rating: ratingValue,
                                  }))
                                }
                                className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border transition ${
                                  isActive
                                    ? "border-amber-200 bg-amber-50 text-amber-500"
                                    : "border-gray-200 bg-white text-stone-300"
                                }`}
                                aria-label={`Rate ${ratingValue} out of 5`}
                              >
                                <Star
                                  className={`h-5 w-5 ${isActive ? "fill-current" : ""}`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="review-comment"
                          className="text-sm font-medium text-text-primary"
                        >
                          Your comment
                        </label>
                        <textarea
                          id="review-comment"
                          value={reviewForm.comment}
                          onChange={(event) =>
                            setReviewForm((current) => ({
                              ...current,
                              comment: event.target.value,
                            }))
                          }
                          rows={5}
                          className="market-input mt-3 min-h-32 w-full px-4 py-3"
                          placeholder="How did the finish, feel, packaging, and overall quality compare to what you expected?"
                        />
                      </div>

                      {reviewSubmitMessage ? (
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm ${
                            reviewSubmitState === "error"
                              ? "border border-red-100 bg-red-50 text-red-700"
                              : "border border-emerald-100 bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {reviewSubmitMessage}
                        </div>
                      ) : null}

                      <button
                        type="submit"
                        disabled={reviewSubmitState === "pending"}
                        className="market-button w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {reviewSubmitState === "pending" ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Saving review
                          </>
                        ) : ownReview ? (
                          "Update review"
                        ) : (
                          "Submit review"
                        )}
                      </button>
                    </form>
                  ) : (
                    <div className="mt-6 rounded-[24px] border border-gray-200 bg-secondary/60 p-5 text-sm text-text-secondary">
                      <p>Login is required to leave a rating or comment.</p>
                      <Link href="/login" className="market-button mt-4">
                        Login to review
                      </Link>
                    </div>
                  )}
                </section>

                {reviewsData.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviewsData.reviews.map((review) => {
                      const isOwnReview = review.user?.id === user?.id;

                      return (
                        <article
                          key={review.id}
                          className="market-card rounded-[32px] p-6"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-3">
                                <p className="text-base font-semibold text-text-primary">
                                  {review.user?.email || "Verified customer"}
                                </p>
                                {isOwnReview ? (
                                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                                    Your review
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                                <RatingStars value={review.rating} size={16} />
                                <span>{formatReviewDate(review.createdAt)}</span>
                              </div>
                            </div>
                            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                              {review.rating}/5
                            </span>
                          </div>

                          <p className="mt-5 text-sm leading-7 text-text-secondary">
                            {review.comment}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-6 text-sm text-text-secondary">
                    No reviews yet. Be the first to rate this product.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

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
