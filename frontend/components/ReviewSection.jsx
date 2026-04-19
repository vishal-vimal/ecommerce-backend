"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ReviewCard from "@/components/ReviewCard";
import ReviewForm from "@/components/ReviewForm";
import StarRating from "@/components/StarRating";
import { useAuth } from "@/components/AuthProvider";
import { getProductReviews } from "@/lib/api";
import {
  EMPTY_REVIEW_SUMMARY,
  buildReviewSummary,
  normalizeReviewResponse,
} from "@/lib/reviews";

export default function ReviewSection({ productId, onSummaryChange }) {
  const { isAuthenticated, user } = useAuth();
  const [reviewsData, setReviewsData] = useState(normalizeReviewResponse());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionState, setActionState] = useState("idle");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadReviews() {
      try {
        setIsLoading(true);
        setError("");

        const response = await getProductReviews(productId);
        const normalizedResponse = normalizeReviewResponse(response);

        if (!isMounted) {
          return;
        }

        setReviewsData(normalizedResponse);
        onSummaryChange?.(normalizedResponse.summary);
      } catch (loadError) {
        if (isMounted) {
          setReviewsData(normalizeReviewResponse());
          setError(loadError.message || "Reviews are unavailable right now.");
          onSummaryChange?.(EMPTY_REVIEW_SUMMARY);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (productId) {
      loadReviews();
    }

    return () => {
      isMounted = false;
    };
  }, [onSummaryChange, productId]);

  const ownReview = reviewsData.reviews.find(
    (review) => review.user.id && review.user.id === user?.id
  );
  const otherReviews = reviewsData.reviews.filter(
    (review) => review.id !== ownReview?.id
  );

  useEffect(() => {
    if (!ownReview) {
      setIsEditing(false);
    }
  }, [ownReview?.id]);

  const handleReviewSaved = async (response, message) => {
    const normalizedResponse = normalizeReviewResponse(response);

    setReviewsData(normalizedResponse);
    setActionState("success");
    setActionMessage(message);
    setIsEditing(false);
    onSummaryChange?.(normalizedResponse.summary);
  };

  const handleReviewDeleted = async (message, reviewId) => {
    setReviewsData((current) => {
      const nextReviews = current.reviews.filter((review) => review.id !== reviewId);
      const nextSummary = buildReviewSummary(nextReviews);

      onSummaryChange?.(nextSummary);

      return {
        reviews: nextReviews,
        summary: nextSummary,
      };
    });
    setActionState("success");
    setActionMessage(message);
    setIsEditing(false);
  };

  return (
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

        {isLoading ? (
          <div className="mt-8 grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
            <div className="market-card animate-pulse rounded-[32px] p-6 sm:p-8">
              <div className="h-5 w-32 rounded-full bg-secondary" />
              <div className="mt-6 h-20 rounded-[24px] bg-secondary" />
              <div className="mt-8 space-y-4">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-4 rounded-full bg-secondary" />
                ))}
              </div>
            </div>
            <div className="space-y-6">
              <div className="market-card animate-pulse rounded-[32px] p-6 sm:p-8">
                <div className="h-5 w-28 rounded-full bg-secondary" />
                <div className="mt-6 h-56 rounded-[24px] bg-secondary" />
              </div>
              <div className="market-card animate-pulse rounded-[32px] p-6 sm:p-8">
                <div className="h-5 w-36 rounded-full bg-secondary" />
                <div className="mt-6 h-40 rounded-[24px] bg-secondary" />
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="mt-8 rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
            <aside className="market-card rounded-[32px] p-6 sm:p-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Average rating
              </p>
              <div className="mt-4 space-y-4">
                <span className="text-5xl font-semibold tracking-tight text-text-primary">
                  {reviewsData.summary.averageRating.toFixed(1)}
                </span>
                <StarRating rating={reviewsData.summary.averageRating} />
                <p className="text-sm text-text-secondary">
                  Based on {reviewsData.summary.reviewCount} customer reviews
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {reviewsData.summary.distribution.map((entry) => {
                  const percentage =
                    reviewsData.summary.reviewCount > 0
                      ? Math.round((entry.count / reviewsData.summary.reviewCount) * 100)
                      : 0;

                  return (
                    <div key={entry.rating} className="flex items-center gap-3">
                      <div className="w-14 text-sm text-text-secondary">
                        {entry.rating} star
                      </div>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-text-primary transition-all"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>
                      <span className="w-12 text-right text-sm text-text-secondary">
                        {percentage}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </aside>

            <div className="space-y-6">
              {actionMessage ? (
                <div
                  className={`rounded-[24px] px-4 py-3 text-sm ${
                    actionState === "error"
                      ? "border border-red-100 bg-red-50 text-red-700"
                      : "border border-emerald-100 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {actionMessage}
                </div>
              ) : null}

              {isAuthenticated ? (
                ownReview && !isEditing ? (
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                          Your review
                        </p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">
                          Your product feedback is already live.
                        </h3>
                      </div>
                    </div>

                    <ReviewCard
                      review={ownReview}
                      isOwnReview
                      onEdit={() => {
                        setActionMessage("");
                        setIsEditing(true);
                      }}
                      onDeleted={handleReviewDeleted}
                    />
                  </section>
                ) : (
                  <section className="market-card rounded-[32px] p-6 sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                          {ownReview ? "Edit your review" : "Write a review"}
                        </p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">
                          {ownReview
                            ? "Update your experience with this product."
                            : "Share your experience with this product."}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-text-secondary">
                          Your review helps other shoppers understand the finish,
                          packaging, quality, and overall feel before they buy.
                        </p>
                      </div>
                    </div>

                    <ReviewForm
                      productId={productId}
                      initialValues={ownReview}
                      submitLabel={ownReview ? "Update review" : "Submit review"}
                      onCancel={ownReview ? () => setIsEditing(false) : undefined}
                      onSuccess={handleReviewSaved}
                    />
                  </section>
                )
              ) : (
                <div className="rounded-[24px] border border-gray-200 bg-secondary/60 p-5 text-sm text-text-secondary">
                  <p>Login is required to leave a rating or review.</p>
                  <Link href="/login" className="market-button mt-4">
                    Login to review
                  </Link>
                </div>
              )}

              {otherReviews.length > 0 ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                      Community feedback
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">
                      What other shoppers are saying.
                    </h3>
                  </div>

                  {otherReviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : reviewsData.reviews.length === 0 ? (
                <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-6 text-sm text-text-secondary">
                  No reviews yet. Be the first to rate this product.
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
