"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import { useAuth } from "@/components/AuthProvider";
import { getOrders } from "@/lib/api";
import { formatPrice } from "@/lib/products";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export default function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      try {
        setIsLoading(true);
        setError("");
        const response = await getOrders(token);

        if (isMounted) {
          setOrders(Array.isArray(response) ? response : []);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load your orders.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadOrders();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <ProtectedPageShell
      eyebrow="My Orders"
      title="Track every order from one place."
      description="Orders are loaded from the protected backend API using your saved JWT session."
    >
      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="market-card animate-pulse rounded-[32px] p-8">
              <div className="h-5 w-24 rounded-full bg-secondary" />
              <div className="mt-4 h-8 w-1/3 rounded-full bg-secondary" />
              <div className="mt-6 h-20 rounded-[24px] bg-secondary" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[28px] border border-gray-200 bg-secondary/70 p-8 text-sm text-text-secondary">
          You do not have any orders yet. Once checkout is completed, they will appear here automatically.
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              href={`/orders/${order._id}`}
              className="market-card rounded-[32px] p-8 transition hover:border-gray-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Order placed on {formatDate(order.createdAt)}
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                    {formatPrice(order.totalAmount)}
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary">
                    {order.items?.length || 0} items
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-text-primary">
                  {order.status}
                </span>
              </div>

              <div className="mt-6 grid gap-3">
                {order.items?.map((item, index) => (
                  <div
                    key={`${order._id}-${index}`}
                    className="rounded-[24px] border border-gray-200 bg-secondary/50 p-4"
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
                      <p className="text-sm font-medium text-text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </ProtectedPageShell>
  );
}
