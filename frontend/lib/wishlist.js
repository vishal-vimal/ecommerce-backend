import { normalizeProduct } from "@/lib/products";

const toProductId = (value) => {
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

export function normalizeWishlistItems(payload) {
  if (!Array.isArray(payload?.wishlist?.items)) {
    return [];
  }

  return payload.wishlist.items
    .map((item) => {
      const product = normalizeProduct(
        item?.product && typeof item.product === "object"
          ? item.product
          : { _id: toProductId(item?.product) }
      );
      const productId = product.id || toProductId(item?.product);

      if (!productId) {
        return null;
      }

      return {
        id: productId,
        product: {
          ...product,
          id: productId,
          _id: productId,
        },
        addedAt: item?.addedAt || "",
      };
    })
    .filter(Boolean);
}

export function extractWishlistProductIds(payload) {
  return normalizeWishlistItems(payload).map((item) => item.product.id);
}
