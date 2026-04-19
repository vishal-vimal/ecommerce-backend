"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, MapPin, ShoppingBag, Star, User2 } from "lucide-react";
import ProtectedPageShell from "@/components/ProtectedPageShell";
import { useAuth } from "@/components/AuthProvider";
import { getOrders, getProfile } from "@/lib/api";
import { formatPrice } from "@/lib/products";

const formatDate = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

const serializeAddress = (address = {}) =>
  [
    address.fullName,
    address.phone,
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join("|");

export default function AccountPage() {
  const router = useRouter();
  const { token, user, logout } = useAuth();
  const [profile, setProfile] = useState(user);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setError("");

        const [profileResponse, ordersResponse] = await Promise.all([
          getProfile(token),
          getOrders(token),
        ]);

        if (!isMounted) {
          return;
        }

        setProfile(profileResponse.user || null);
        setOrders(Array.isArray(ordersResponse) ? ordersResponse : []);
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load your account dashboard.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadDashboard();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  const recentOrders = orders.slice(0, 3);
  const savedAddresses = useMemo(() => {
    const addresses = orders
      .map((order) => order.shippingAddress)
      .filter((address) => address && address.addressLine1);

    return [...new Map(addresses.map((address) => [serializeAddress(address), address])).values()];
  }, [orders]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <ProtectedPageShell
      eyebrow="Account Dashboard"
      title="Your profile, orders, and delivery details in one place."
      description="This dashboard keeps account details, recent order activity, saved addresses, and session controls together in a premium white account area."
    >
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="market-card animate-pulse rounded-[32px] p-8">
            <div className="h-5 w-28 rounded-full bg-secondary" />
            <div className="mt-4 h-10 w-2/3 rounded-full bg-secondary" />
            <div className="mt-8 h-40 rounded-[24px] bg-secondary" />
          </div>
          <div className="space-y-6">
            <div className="market-card animate-pulse rounded-[32px] p-8">
              <div className="h-5 w-32 rounded-full bg-secondary" />
              <div className="mt-6 h-48 rounded-[24px] bg-secondary" />
            </div>
            <div className="market-card animate-pulse rounded-[32px] p-8">
              <div className="h-5 w-32 rounded-full bg-secondary" />
              <div className="mt-6 h-40 rounded-[24px] bg-secondary" />
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[28px] border border-red-100 bg-red-50 p-6 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-6">
            <section className="market-card rounded-[32px] p-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-text-primary">
                <User2 className="h-5 w-5" />
              </div>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                Profile Info
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
                {profile?.email || "Customer account"}
              </h2>
              <div className="mt-8 space-y-4 text-sm">
                <div>
                  <p className="text-text-secondary">User ID</p>
                  <p className="mt-1 font-medium text-text-primary">
                    {profile?.id || "Unavailable"}
                  </p>
                </div>
                <div>
                  <p className="text-text-secondary">Email</p>
                  <p className="mt-1 font-medium text-text-primary">
                    {profile?.email || "Unavailable"}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Link href="/orders" className="market-button-secondary w-full">
                  <ShoppingBag className="h-4 w-4" />
                  Order History
                </Link>
                <Link href="/account/reviews" className="market-button-secondary w-full">
                  <Star className="h-4 w-4" />
                  My Reviews
                </Link>
              </div>

              <button onClick={handleLogout} className="market-button-secondary mt-4 w-full">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </section>

            <section className="market-card rounded-[32px] p-8">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Saved Addresses
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold tracking-tight text-text-primary">
                    Delivery destinations you have used
                  </h3>
                </div>
              </div>

              {savedAddresses.length === 0 ? (
                <p className="mt-6 text-sm leading-7 text-text-secondary">
                  No saved addresses yet. Once you place orders, shipping addresses will appear here automatically.
                </p>
              ) : (
                <div className="mt-6 grid gap-4">
                  {savedAddresses.map((address) => (
                    <article
                      key={serializeAddress(address)}
                      className="rounded-[24px] border border-gray-200 bg-secondary/50 p-5"
                    >
                      <p className="text-sm font-semibold text-text-primary">
                        {address.fullName}
                      </p>
                      <p className="mt-2 text-sm leading-7 text-text-secondary">
                        {address.addressLine1}
                        {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                        <br />
                        {address.city}, {address.state} {address.postalCode}
                        <br />
                        {address.country}
                        <br />
                        {address.phone}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="market-card rounded-[32px] p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-text-primary">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                    Recent Orders
                  </p>
                  <h3 className="mt-1 text-2xl font-semibold tracking-tight text-text-primary">
                    Your latest activity
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/orders" className="market-button-secondary">
                  View all orders
                </Link>
                <Link href="/account/reviews" className="market-button-secondary">
                  My Reviews
                </Link>
              </div>
            </div>

            {recentOrders.length === 0 ? (
              <div className="mt-8 rounded-[24px] border border-gray-200 bg-secondary/50 p-6 text-sm text-text-secondary">
                You do not have any orders yet. Once checkout is completed, your recent orders will appear here.
              </div>
            ) : (
              <div className="mt-8 grid gap-4">
                {recentOrders.map((order) => (
                  <Link
                    key={order._id}
                    href={`/orders/${order._id}`}
                    className="rounded-[24px] border border-gray-200 bg-secondary/50 p-5 transition hover:border-gray-300 hover:bg-white"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                          {formatDate(order.createdAt)}
                        </p>
                        <h4 className="mt-2 text-lg font-semibold tracking-tight text-text-primary">
                          {formatPrice(order.totalAmount)}
                        </h4>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-text-primary shadow-sm">
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-4 text-sm text-text-secondary">
                      {order.items?.length || 0} items
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </ProtectedPageShell>
  );
}
