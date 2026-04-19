"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import { useAuth } from "@/components/AuthProvider";
import { getOrderById } from "@/lib/api";
import { formatPrice } from "@/lib/products";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const orderId = searchParams.get("orderId");

  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      if (!orderId) {
        setError("Order reference is missing.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");
        const response = await getOrderById(orderId, token);

        if (isMounted) {
          setOrder(response);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load your order confirmation.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadOrder();
    }

    return () => {
      isMounted = false;
    };
  }, [orderId, token]);

  return (
    <ProtectedPageShell
      eyebrow="Order Success"
      title="Your order has been placed successfully."
      description="The checkout flow is now connected end-to-end with the backend order API and protected auth session."
    >
      {isLoading ? (
        <div className="market-card animate-pulse rounded-[32px] p-8">
          <div className="h-5 w-32 rounded-full bg-secondary" />
          <div className="mt-6 h-72 rounded-[24px] bg-secondary" />
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="market-card rounded-[32px] p-8">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-text-primary">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-text-primary">
              Thank you for your purchase.
            </h2>
            <p className="mt-4 text-sm leading-7 text-text-secondary">
              Your payment method was recorded as {order.paymentMethod}. You can review this order any time from your orders page.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link href="/orders" className="market-button">
                View orders
              </Link>
              <Link href="/" className="market-button-secondary">
                Continue shopping
              </Link>
            </div>
          </div>

          <div className="market-card rounded-[32px] p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                  Order confirmation
                </p>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                  {formatPrice(order.totalAmount)}
                </h3>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                {order.status}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-text-secondary">Order ID</p>
                <p className="mt-1 text-sm font-medium text-text-primary">{order._id}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Placed on</p>
                <p className="mt-1 text-sm font-medium text-text-primary">
                  {formatDate(order.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {order.items?.map((item, index) => (
                <div
                  key={`${order._id}-${index}`}
                  className="rounded-[24px] border border-gray-200 bg-secondary/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{item.name}</p>
                      <p className="mt-1 text-sm text-text-secondary">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-text-primary">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {order.shippingAddress ? (
              <div className="mt-8 border-t border-gray-200 pt-6">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                  Shipping address
                </p>
                <p className="mt-3 text-sm leading-7 text-text-secondary">
                  {order.shippingAddress.fullName}
                  <br />
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2
                    ? `, ${order.shippingAddress.addressLine2}`
                    : ""}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.postalCode}
                  <br />
                  {order.shippingAddress.country}
                  <br />
                  {order.shippingAddress.phone}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </ProtectedPageShell>
  );
}
