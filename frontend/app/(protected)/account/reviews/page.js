"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import ReviewCard from "@/components/ReviewCard";
import { useAuth } from "@/components/AuthProvider";
import { getUserReviews } from "@/lib/api";
import { normalizeReviewList } from "@/lib/reviews";

export default function AccountReviewsPage() {
  const { token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadReviews() {
      try {
        setIsLoading(true);
        setError("");

        const response = await getUserReviews(token);

        if (isMounted) {
          setReviews(normalizeReviewList(response));
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load your reviews.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadReviews();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleReviewDeleted = async (message, reviewId) => {
    setReviews((current) => current.filter((review) => review.id !== reviewId));
    setActionMessage(message);
  };

  return (
    <ProtectedPageShell
      eyebrow="My Reviews"
      title="All the product feedback you have shared."
      description="Track every rating you have submitted, jump back to the product page, or remove outdated feedback whenever you need to."
    >
      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="market-card animate-pulse rounded-[32px] p-6">
              <div className="h-4 w-24 rounded-full bg-secondary" />
              <div className="mt-4 h-8 w-2/3 rounded-full bg-secondary" />
              <div className="mt-4 h-24 rounded-[24px] bg-secondary" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-8 text-sm text-text-secondary">
          <p>You have not submitted any reviews yet. Once you rate products, they will appear here.</p>
          <Link href="/products" className="market-button mt-5">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {actionMessage ? (
            <div className="rounded-[24px] border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {actionMessage}
            </div>
          ) : null}

          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isOwnReview
              showProduct
              onDeleted={handleReviewDeleted}
            />
          ))}
        </div>
      )}
    </ProtectedPageShell>
  );
}
