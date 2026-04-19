"use client";

import { useState } from "react";
import Link from "next/link";
import { LoaderCircle, PencilLine, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import StarRating from "@/components/StarRating";
import { deleteReview } from "@/lib/api";
import {
  formatReviewDate,
  getReviewerDisplayName,
} from "@/lib/reviews";

export default function ReviewCard({
  review,
  isOwnReview = false,
  onDeleted,
  onEdit,
  showProduct = false,
}) {
  const { token } = useAuth();
  const [deleteState, setDeleteState] = useState("idle");
  const [deleteError, setDeleteError] = useState("");

  const handleDelete = async () => {
    const hasConfirmed = window.confirm(
      "Do you want to delete this review? This action cannot be undone."
    );

    if (!hasConfirmed) {
      return;
    }

    try {
      setDeleteState("pending");
      setDeleteError("");

      const response = await deleteReview(review.id, token);
      await onDeleted?.(response.message || "Review deleted successfully.", review.id);
    } catch (deleteReviewError) {
      setDeleteError(
        deleteReviewError.message || "Unable to delete this review right now."
      );
    } finally {
      setDeleteState("idle");
    }
  };

  return (
    <article className="market-card rounded-[32px] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {showProduct && review.product?.id ? (
            <Link
              href={`/product/${review.product.id}`}
              className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary transition hover:text-text-primary"
            >
              {review.product.name}
            </Link>
          ) : (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
              {formatReviewDate(review.createdAt)}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <p className="text-base font-semibold text-text-primary">
              {getReviewerDisplayName(review.user)}
            </p>
            {isOwnReview ? (
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                Your review
              </span>
            ) : null}
          </div>

          <div className="mt-3">
            <StarRating rating={review.rating} />
          </div>
        </div>

        <p className="text-sm text-text-secondary">
          {formatReviewDate(review.updatedAt || review.createdAt)}
        </p>
      </div>

      {review.title ? (
        <h3 className="mt-5 text-xl font-semibold tracking-tight text-text-primary">
          {review.title}
        </h3>
      ) : null}

      <p className="mt-3 text-sm leading-7 text-text-secondary">
        {review.comment}
      </p>

      {deleteError ? (
        <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {deleteError}
        </div>
      ) : null}

      {isOwnReview ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {onEdit ? (
            <button onClick={onEdit} className="market-button-secondary gap-2 px-4 py-2.5 text-sm">
              <PencilLine className="h-4 w-4" />
              Edit
            </button>
          ) : null}

          <button
            onClick={handleDelete}
            disabled={deleteState === "pending"}
            className="market-button-secondary gap-2 px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleteState === "pending" ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Deleting
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                Delete
              </>
            )}
          </button>
        </div>
      ) : null}
    </article>
  );
}
