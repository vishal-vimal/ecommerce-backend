"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthPageShell from "@/components/AuthPageShell";
import { useAuth } from "@/components/AuthProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/account");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      await register({
        email: formData.email,
        password: formData.password,
      });

      setSuccess("Account created successfully. Redirecting to login...");
      setTimeout(() => {
        router.push("/login?registered=1");
      }, 900);
    } catch (submitError) {
      setError(submitError.message || "Unable to register right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthPageShell
      eyebrow="Create Account"
      title="Register once, then unlock your cart, profile, and orders."
      description="Your registration page is connected to the live backend auth API and keeps the premium white storefront style intact."
      asideTitle="A cleaner account entry point for the full ecommerce flow."
      asideDescription="After registration, customers can log in, keep a JWT-backed session, and access protected pages across the storefront."
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
          Register
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary">
          Create your account
        </h2>
        <p className="mt-3 text-sm leading-7 text-text-secondary">
          Use a valid email and a password with at least 8 characters, including one letter and one number.
        </p>

        {error ? (
          <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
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
              autoComplete="new-password"
              required
              value={formData.password}
              onChange={handleChange}
              className="market-input mt-2 h-12 w-full px-4"
              placeholder="Create a secure password"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="text-sm font-medium text-text-primary">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              className="market-input mt-2 h-12 w-full px-4"
              placeholder="Re-enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="market-button h-12 w-full disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-sm text-text-secondary">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-text-primary underline-offset-4 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </AuthPageShell>
  );
}
