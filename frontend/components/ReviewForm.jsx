"use client";

import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import StarRating from "@/components/StarRating";
import { submitReview } from "@/lib/api";

const DEFAULT_FORM_STATE = {
  rating: 0,
  title: "",
  comment: "",
};

export default function ReviewForm({
  productId,
  initialValues,
  submitLabel = "Submit review",
  onCancel,
  onSuccess,
}) {
  const { token } = useAuth();
  const [formState, setFormState] = useState(DEFAULT_FORM_STATE);
  const [submitState, setSubmitState] = useState("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setFormState({
      rating: Number(initialValues?.rating) || 0,
      title: initialValues?.title || "",
      comment: initialValues?.comment || "",
    });
    setSubmitState("idle");
    setMessage("");
  }, [initialValues?.comment, initialValues?.rating, initialValues?.title]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const rating = Number(formState.rating || 0);
    const title = formState.title.trim();
    const comment = formState.comment.trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setSubmitState("error");
      setMessage("Please choose a star rating before submitting your review.");
      return;
    }

    if (!title) {
      setSubmitState("error");
      setMessage("Please add a short title for your review.");
      return;
    }

    if (!comment) {
      setSubmitState("error");
      setMessage("Please add a comment before submitting your review.");
      return;
    }

    try {
      setSubmitState("pending");
      setMessage("");

      const response = await submitReview(
        productId,
        {
          rating,
          title,
          comment,
        },
        token
      );
      const successMessage = response.message || "Your review has been saved.";

      setSubmitState("success");
      setMessage(successMessage);
      await onSuccess?.(response, successMessage);
    } catch (submitError) {
      setSubmitState("error");
      setMessage(
        submitError.message || "Unable to submit your review right now."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <p className="text-sm font-medium text-text-primary">Your rating</p>
        <div className="mt-3">
          <StarRating
            rating={formState.rating}
            interactive
            onChange={(nextRating) =>
              setFormState((current) => ({
                ...current,
                rating: nextRating,
              }))
            }
          />
        </div>
      </div>

      <div>
        <label htmlFor="review-title" className="text-sm font-medium text-text-primary">
          Review title
        </label>
        <input
          id="review-title"
          type="text"
          maxLength={160}
          value={formState.title}
          onChange={(event) =>
            setFormState((current) => ({
              ...current,
              title: event.target.value,
            }))
          }
          className="market-input mt-3 h-12 w-full px-4"
          placeholder="What stood out most about this product?"
        />
      </div>

      <div>
        <label htmlFor="review-comment" className="text-sm font-medium text-text-primary">
          Your comment
        </label>
        <textarea
          id="review-comment"
          value={formState.comment}
          onChange={(event) =>
            setFormState((current) => ({
              ...current,
              comment: event.target.value,
            }))
          }
          rows={5}
          className="market-input mt-3 min-h-32 w-full px-4 py-3"
          placeholder="Share details about the quality, finish, fit, packaging, and overall value."
        />
      </div>

      {message ? (
        <div
          className={`rounded-2xl px-4 py-3 text-sm ${
            submitState === "error"
              ? "border border-red-100 bg-red-50 text-red-700"
              : "border border-emerald-100 bg-emerald-50 text-emerald-700"
          }`}
        >
          {message}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={submitState === "pending"}
          className="market-button w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitState === "pending" ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Saving review
            </>
          ) : (
            submitLabel
          )}
        </button>

        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="market-button-secondary w-full sm:w-auto"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
