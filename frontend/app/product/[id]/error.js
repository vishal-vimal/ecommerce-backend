"use client";

import Link from "next/link";

export default function Error({ reset }) {
  return (
    <div className="min-h-screen bg-background px-4 py-16 text-text-primary">
      <div className="mx-auto max-w-3xl rounded-[32px] border border-red-100 bg-red-50/70 p-8">
        <p className="text-lg font-semibold text-red-900">
          Something went wrong while loading this product.
        </p>
        <p className="mt-2 text-sm leading-7 text-red-700">
          Try the request again, or return to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => reset()}
            className="market-button-secondary border-red-200 bg-white"
          >
            Try again
          </button>
          <Link href="/" className="market-button">
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
