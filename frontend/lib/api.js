const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

const getErrorMessage = (payload) => {
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    return payload.errors.join(" ");
  }

  if (payload?.message) {
    return payload.message;
  }

  if (typeof payload === "string" && payload) {
    return payload;
  }

  return "Request failed";
};

async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(getErrorMessage(payload));
  }

  return payload;
}

export async function getProducts(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    const normalizedValue = typeof value === "string" ? value.trim() : value;

    if (normalizedValue === "") {
      return;
    }

    query.set(key, String(normalizedValue));
  });

  const path = query.toString() ? `/api/products?${query.toString()}` : "/api/products";

  return fetchJson(path, {
    cache: "no-store",
  });
}

export async function getProductById(productId) {
  return fetchJson(`/api/products/${productId}`, {
    cache: "no-store",
  });
}

export async function getProductReviews(productId) {
  return fetchJson(`/api/products/${productId}/reviews`, {
    cache: "no-store",
  });
}

export async function submitProductReview(productId, payload, token) {
  return fetchJson(`/api/products/${productId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload) {
  return fetchJson("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function registerUser(payload) {
  return fetchJson("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function getCurrentUser(token) {
  return fetchJson("/api/auth/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function addToCart(payload, token) {
  return fetchJson("/api/cart", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function getCart(token) {
  return fetchJson("/api/cart", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function updateCartQuantity(productId, quantity, token) {
  return fetchJson(`/api/cart/${productId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(productId, token) {
  return fetchJson(`/api/cart/${productId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getOrders(token) {
  return fetchJson("/api/orders", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function createOrder(payload, token) {
  return fetchJson("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function getOrderById(orderId, token) {
  return fetchJson(`/api/orders/${orderId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function getProfile(token) {
  return fetchJson("/api/profile", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function getWishlist(token) {
  return fetchJson("/api/wishlist", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}

export async function addToWishlist(payload, token) {
  return fetchJson("/api/wishlist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function removeWishlistItem(productId, token) {
  return fetchJson(`/api/wishlist/${productId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function moveWishlistItemToCart(productId, token) {
  return fetchJson(`/api/wishlist/${productId}/move-to-cart`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
