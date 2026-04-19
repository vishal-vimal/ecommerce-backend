export const EMPTY_REVIEW_SUMMARY = {
  averageRating: 0,
  reviewCount: 0,
  distribution: [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: 0,
  })),
};

const toIdString = (value) => {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object") {
    return value._id?.toString?.() || value.id?.toString?.() || "";
  }

  return value.toString();
};

const toTrimmedString = (value, fallback = "") => {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();
  return trimmed || fallback;
};

const normalizeDistribution = (distribution = []) =>
  [5, 4, 3, 2, 1].map((rating) => {
    const entry = Array.isArray(distribution)
      ? distribution.find((item) => Number(item?.rating) === rating)
      : null;

    return {
      rating,
      count: Number.isFinite(Number(entry?.count)) ? Number(entry.count) : 0,
    };
  });

export function buildReviewSummary(reviews = []) {
  const normalizedReviews = Array.isArray(reviews) ? reviews : [];
  const reviewCount = normalizedReviews.length;
  const totalRating = normalizedReviews.reduce(
    (sum, review) => sum + (Number.isFinite(Number(review.rating)) ? Number(review.rating) : 0),
    0
  );

  return {
    averageRating:
      reviewCount > 0 ? Number((totalRating / reviewCount).toFixed(1)) : 0,
    reviewCount,
    distribution: [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: normalizedReviews.filter((review) => Number(review.rating) === rating).length,
    })),
  };
}

export function normalizeReview(review = {}) {
  const productId = toIdString(review.product?._id || review.product?.id || review.product);

  return {
    id: toIdString(review._id || review.id),
    rating: Number.isFinite(Number(review.rating)) ? Number(review.rating) : 0,
    title: toTrimmedString(review.title),
    comment: toTrimmedString(review.comment),
    createdAt: review.createdAt || "",
    updatedAt: review.updatedAt || "",
    user: {
      id: toIdString(review.user?._id || review.user?.id || review.user),
      email: toTrimmedString(review.user?.email, "Verified customer"),
    },
    product: productId
      ? {
          id: productId,
          name: toTrimmedString(review.product?.name, "Product"),
          image: toTrimmedString(review.product?.image),
        }
      : null,
  };
}

export function normalizeReviewResponse(payload = {}) {
  const reviews = Array.isArray(payload.reviews)
    ? payload.reviews.map((review) => normalizeReview(review))
    : [];
  const fallbackSummary = buildReviewSummary(reviews);

  return {
    reviews,
    summary: {
      averageRating: Number.isFinite(Number(payload.summary?.averageRating))
        ? Number(payload.summary.averageRating)
        : fallbackSummary.averageRating,
      reviewCount: Number.isFinite(Number(payload.summary?.reviewCount))
        ? Number(payload.summary.reviewCount)
        : fallbackSummary.reviewCount,
      distribution: Array.isArray(payload.summary?.distribution)
        ? normalizeDistribution(payload.summary.distribution)
        : fallbackSummary.distribution,
    },
  };
}

export function normalizeReviewList(payload = {}) {
  const reviewsSource = Array.isArray(payload) ? payload : payload.reviews;
  return Array.isArray(reviewsSource)
    ? reviewsSource.map((review) => normalizeReview(review))
    : [];
}

const formatNamePart = (value) => {
  if (!value) {
    return "";
  }

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};

export function getReviewerDisplayName(user = {}) {
  const email = toTrimmedString(user.email);

  if (!email || !email.includes("@")) {
    return "Verified customer";
  }

  const localPart = email.split("@")[0];
  const nameParts = localPart
    .split(/[._-]+/)
    .map((part) => formatNamePart(part))
    .filter(Boolean);

  if (nameParts.length === 0) {
    return "Verified customer";
  }

  if (nameParts.length === 1) {
    return nameParts[0];
  }

  return `${nameParts[0]} ${nameParts[1].charAt(0)}.`;
}

export function formatReviewDate(value) {
  if (!value) {
    return "Recently";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
