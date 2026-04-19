"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthPageShell from "@/components/AuthPageShell";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nextPath = searchParams.get("next") || "/account";
  const registered = searchParams.get("registered") === "1";

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(nextPath);
    }
  }, [isAuthenticated, isLoading, nextPath, router]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setError("");
      await login(formData);
      router.replace(nextPath);
    } catch (submitError) {
      setError(submitError.message || "Unable to log in right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthPageShell
      eyebrow="Welcome Back"
      title="Login to continue your premium storefront experience."
      description="Access your profile, orders, cart, and checkout with a clean sign-in flow connected to your backend auth API."
      asideTitle="Protected shopping, without breaking the storefront."
      asideDescription="Your login now powers the global navbar state, guarded pages, and token-based API access across the ecommerce frontend."
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
          Login
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
          Sign in to your account
        </h2>
        <p className="mt-3 text-sm leading-7 text-text-secondary">
          Use your registered email and password to continue.
        </p>

        {registered ? (
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Registration successful. Please log in to continue.
          </div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-text-primary">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="market-input mt-2 h-12 w-full px-4"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-text-primary">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={handleChange}
              className="market-input mt-2 h-12 w-full px-4"
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="market-button h-12 w-full disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-sm text-text-secondary">
          New here?{" "}
          <Link href="/register" className="font-medium text-text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthPageShell>
  );
}
