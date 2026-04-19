"use client";

import { motion } from "framer-motion";
import { Heart, LoaderCircle, Menu, ShoppingBag, User2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import SearchBar from "@/components/SearchBar";

const navItems = [
  { label: "Shop", href: "/products" },
  { label: "Trending", href: "/products?sort=newest" },
  { label: "Categories", href: "/#categories" },
];

export default function Navbar() {
  const router = useRouter();
  const { isAuthenticated, isLoading, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55 }}
      className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <button className="market-tab inline-flex h-11 w-11 items-center justify-center px-0 py-0 lg:hidden">
          <Menu className="h-5 w-5" />
        </button>

        <Link
          href="/"
          className="min-w-fit text-xl font-semibold tracking-tight text-text-primary sm:text-2xl"
        >
          artisan lane
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className="market-tab">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden max-w-md flex-1 lg:block">
          <SearchBar />
        </div>

        <div className="flex items-center gap-3">
          {isLoading ? (
            <div className="hidden h-11 items-center rounded-2xl border border-gray-200 bg-white px-4 text-sm text-text-secondary shadow-sm sm:inline-flex">
              <LoaderCircle className="h-4 w-4 animate-spin" />
            </div>
          ) : isAuthenticated ? (
            <>
              <Link href="/account" className="market-tab hidden h-11 items-center gap-2 sm:inline-flex">
                <User2 className="h-4 w-4" />
                Profile
              </Link>
              <Link href="/wishlist" className="market-tab hidden h-11 items-center gap-2 sm:inline-flex">
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
              <Link href="/orders" className="market-tab hidden h-11 items-center gap-2 sm:inline-flex">
                Orders
              </Link>
              <button
                onClick={handleLogout}
                className="market-tab hidden h-11 items-center gap-2 sm:inline-flex"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="market-tab hidden h-11 items-center gap-2 sm:inline-flex">
                <User2 className="h-4 w-4" />
                Login
              </Link>
              <Link href="/register" className="market-tab hidden h-11 items-center gap-2 sm:inline-flex">
                Register
              </Link>
            </>
          )}

          {isAuthenticated ? (
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="market-tab relative inline-flex h-11 w-11 items-center justify-center px-0 py-0 text-text-primary"
            >
              <Heart className="h-5 w-5" />
            </Link>
          ) : null}

          <Link
            href="/cart"
            aria-label="Cart"
            className="market-tab relative inline-flex h-11 w-11 items-center justify-center px-0 py-0 text-text-primary"
          >
            <ShoppingBag className="h-5 w-5" />
          </Link>
        </div>
      </div>

      <div className="border-t border-gray-200 px-4 py-3 lg:hidden">
        <SearchBar />

        <div className="mt-3 flex flex-wrap gap-2">
          {isLoading ? (
            <div className="market-tab">
              <LoaderCircle className="h-4 w-4 animate-spin" />
            </div>
          ) : isAuthenticated ? (
            <>
              <Link href="/account" className="market-tab">
                Profile
              </Link>
              <Link href="/wishlist" className="market-tab">
                Wishlist
              </Link>
              <Link href="/orders" className="market-tab">
                Orders
              </Link>
              <button onClick={handleLogout} className="market-tab">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="market-tab">
                Login
              </Link>
              <Link href="/register" className="market-tab">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.header>
  );
}
