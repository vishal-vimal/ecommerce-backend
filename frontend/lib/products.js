export const FALLBACK_PRODUCT_IMAGE = "/assets/product-bag.svg";

export const formatINR = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(Number(price)) ? Number(price) : 0);

export const formatPrice = formatINR;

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

const sanitizeText = (value, fallback) => {
  if (typeof value !== "string") {
    return fallback;
  }

  const trimmed = value.trim();
  return trimmed || fallback;
};

const uniqueValues = (values) => [...new Set(values.filter(Boolean))];

export function normalizeProduct(product = {}) {
  const id = toIdString(product._id || product.id);
  const relatedProducts = Array.isArray(product.relatedProducts)
    ? uniqueValues(product.relatedProducts.map((item) => toIdString(item)))
    : [];
  const tags = Array.isArray(product.tags)
    ? uniqueValues(
        product.tags.filter(
          (tag) => typeof tag === "string" && tag.trim().length > 0
        )
      )
    : [];

  return {
    id,
    _id: id,
    name: sanitizeText(product.name, "Untitled product"),
    price: Number.isFinite(Number(product.price)) ? Number(product.price) : 0,
    description: sanitizeText(
      product.description,
      "No description has been added for this product yet."
    ),
    image: sanitizeText(product.image, FALLBACK_PRODUCT_IMAGE),
    category: sanitizeText(product.category, "Curated pick"),
    tags,
    relatedProducts,
  };
}

export function pickRelatedProducts(product, products, limit = 4) {
  if (!product || !Array.isArray(products)) {
    return [];
  }

  const currentId = product.id;
  const relatedIds = new Set(product.relatedProducts || []);
  const currentTags = new Set(product.tags || []);
  const normalizedProducts = products
    .map((item) => normalizeProduct(item))
    .filter((item) => item.id && item.id !== currentId);

  const directMatches = normalizedProducts.filter((item) => relatedIds.has(item.id));

  if (directMatches.length > 0) {
    return directMatches.slice(0, limit);
  }

  const categoryMatches = normalizedProducts.filter(
    (item) => item.category === product.category
  );
  const tagMatches = normalizedProducts.filter((item) =>
    item.tags.some((tag) => currentTags.has(tag))
  );

  return uniqueValues([
    ...categoryMatches.map((item) => item.id),
    ...tagMatches.map((item) => item.id),
    ...normalizedProducts.map((item) => item.id),
  ])
    .map((id) => normalizedProducts.find((item) => item.id === id))
    .filter(Boolean)
    .slice(0, limit);
}
