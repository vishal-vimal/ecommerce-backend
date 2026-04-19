"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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

export default function OrderDetailsPage({ params }) {
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      try {
        setIsLoading(true);
        setError("");
        const response = await getOrderById(params.id, token);

        if (isMounted) {
          setOrder(response);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load this order.");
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
  }, [params.id, token]);

  return (
    <ProtectedPageShell
      eyebrow="Order Details"
      title="A complete breakdown of your order."
      description="Review products, quantities, totals, shipping details, payment method, and current status from the protected backend order API."
    >
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-sm text-text-secondary transition hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to orders
      </Link>

      {isLoading ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-32 rounded-full bg-secondary" />
            <div className="mt-6 h-72 rounded-[24px] bg-secondary" />
          </div>
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-24 rounded-full bg-secondary" />
            <div className="mt-6 h-72 rounded-[24px] bg-secondary" />
          </div>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="market-card rounded-[32px] p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                  Order placed on {formatDate(order.createdAt)}
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
                  {formatPrice(order.totalAmount)}
                </h2>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                {order.status}
              </span>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-text-secondary">Order ID</p>
                <p className="mt-1 text-sm font-medium text-text-primary">{order._id}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Payment method</p>
                <p className="mt-1 text-sm font-medium text-text-primary">
                  {order.paymentMethod || "Not specified"}
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              {order.items?.map((item, index) => (
                <article
                  key={`${order._id}-${index}`}
                  className="rounded-[24px] border border-gray-200 bg-secondary/50 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm text-text-secondary">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-text-secondary">
                        {formatPrice(item.price)} each
                      </p>
                      <p className="mt-1 text-sm font-medium text-text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <div className="market-card rounded-[32px] p-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Totals
              </p>
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-sm text-text-secondary">
                  <span>Items</span>
                  <span>{order.items?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-text-secondary">
                  <span>Total amount</span>
                  <span>{formatPrice(order.totalAmount)}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-text-secondary">
                  <span>Status</span>
                  <span>{order.status}</span>
                </div>
              </div>
            </div>

            <div className="market-card rounded-[32px] p-8">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Shipping
              </p>
              {order.shippingAddress ? (
                <p className="mt-6 text-sm leading-7 text-text-secondary">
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
              ) : (
                <p className="mt-6 text-sm leading-7 text-text-secondary">
                  Shipping details were not recorded for this order.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </ProtectedPageShell>
  );
}
