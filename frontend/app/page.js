"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Heart, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import SectionTitle from "@/components/SectionTitle";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import Footer from "@/components/Footer";
import { getProducts } from "@/lib/api";
import { formatPrice, normalizeProduct } from "@/lib/products";
import { categoryPills, collections, promoPanels } from "@/lib/mock-data";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setError("");

        const response = await getProducts();
        const normalizedProducts = Array.isArray(response)
          ? response.map((product) => normalizeProduct(product))
          : [];

        if (isMounted) {
          setProducts(normalizedProducts);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError.message || "Unable to load products right now. Please try again."
          );
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const featuredProduct = products[0];

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />

      <main className="pb-20">
        <section className="border-b border-gray-200 bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)]">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-14">
            <motion.div
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.45 }}
              variants={fadeUp}
              className="self-center"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-text-secondary">
                <Sparkles className="h-3.5 w-3.5" />
                Curated gifts for every celebration
              </div>

              <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl">
                Discover thoughtful finds from a cleaner, more premium marketplace.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-8 text-text-secondary">
                Shop greeting cards, jewellery, handmade gifts, and home accents with a calm marketplace layout that puts products first.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <SearchBar
                  placeholder="Search gifts, jewellery, cards, wall art..."
                  containerClassName="h-14 flex-1 rounded-[22px]"
                />
                <Link href="/products" className="market-button h-14 px-6">
                  Explore now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {["Handmade Gifts", "Wedding Cards", "Home Decor", "Jewellery"].map((tag) => (
                  <span key={tag} className="market-pill text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              animate="visible"
              transition={{ duration: 0.5, delay: 0.08 }}
              variants={fadeUp}
              className="market-card overflow-hidden rounded-[28px] bg-secondary"
            >
              <div className="grid h-full gap-0 sm:grid-cols-[0.95fr_1.05fr]">
                <div className="flex flex-col justify-between p-6 sm:p-7">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                      Featured gift idea
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                      A softer way to gift beautifully.
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-text-secondary">
                      Build a gifting moment with artful cards, candles, and keepsakes packaged to feel personal.
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4">
                    {isLoading ? (
                      <div className="w-full animate-pulse space-y-3">
                        <div className="h-3 w-20 rounded-full bg-secondary" />
                        <div className="h-6 w-2/3 rounded-full bg-secondary" />
                        <div className="h-4 w-24 rounded-full bg-secondary" />
                      </div>
                    ) : featuredProduct ? (
                      <>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                            Best seller
                          </p>
                          <p className="mt-1 text-lg font-semibold tracking-tight text-text-primary">
                            {featuredProduct.name}
                          </p>
                          <p className="mt-1 text-sm text-text-secondary">
                            {formatPrice(featuredProduct.price)}
                          </p>
                        </div>
                        <Link
                          href={`/product/${featuredProduct.id}`}
                          className="market-button-secondary rounded-xl px-3 py-2 text-xs"
                        >
                          View
                        </Link>
                      </>
                    ) : (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                          Catalog update
                        </p>
                        <p className="mt-1 text-sm text-text-secondary">
                          Products will appear here once the API returns live data.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="relative min-h-[18rem] bg-white">
                  {featuredProduct ? (
                    <img
                      src={featuredProduct.image}
                      alt={featuredProduct.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[18rem] items-center justify-center bg-secondary text-sm text-text-secondary">
                      Premium product preview
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section
          id="featured-products"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="flex items-end justify-between gap-4">
            <SectionTitle
              eyebrow="Featured Gift Ideas"
              title="Thoughtful picks in a tighter, product-first layout."
              description="Compact cards, easy scanning, and clear pricing in Indian rupees."
            />
            <Link href="/products" className="market-button-secondary hidden shrink-0 sm:inline-flex">
              View all
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {isLoading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <motion.div
                    key={index}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    variants={fadeUp}
                  >
                    <ProductCardSkeleton />
                  </motion.div>
                ))
              : products.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    variants={fadeUp}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
          </div>

          {!isLoading && error ? (
            <div className="mt-6 flex flex-col items-start gap-4 rounded-[28px] border border-red-100 bg-red-50/70 p-5 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold text-red-900">Could not load products</p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
              <button
                onClick={() => setReloadKey((value) => value + 1)}
                className="market-button-secondary border-red-200 bg-white"
              >
                Try again
              </button>
            </div>
          ) : null}

          {!isLoading && !error && products.length === 0 ? (
            <div className="mt-6 rounded-[28px] border border-gray-200 bg-secondary/70 p-6 text-sm text-text-secondary">
              No products are available yet. Add products in the backend and they will appear here automatically.
            </div>
          ) : null}
        </section>

        <section id="categories" className="bg-secondary">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Browse Categories"
              title="Category pills made for quick discovery."
              description="Explore the most searched gifting and decor categories in one glance."
            />

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {categoryPills.map((category, index) => (
                <motion.button
                  key={category}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  variants={fadeUp}
                  className="market-card flex min-h-14 items-center justify-center px-4 py-3 text-center text-sm font-medium text-text-primary"
                >
                  {category}
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Most Loved Categories"
            title="Image-led category cards with softer shadows and more breathing room."
            description="A cleaner marketplace grid that highlights categories first, then products."
          />

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {collections.map((collection, index) => (
              <motion.article
                key={collection.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                variants={fadeUp}
                className="market-card overflow-hidden"
              >
                <div className="relative aspect-[4/3] bg-secondary">
                  <Image
                    src={collection.image}
                    alt={collection.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                      {collection.label}
                    </p>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-text-secondary">
                      {collection.count}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-text-primary">
                    {collection.title}
                  </h3>
                  <p className="text-sm leading-7 text-text-secondary">
                    {collection.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="bg-secondary">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <SectionTitle
                eyebrow="More To Explore"
                title="Most loved marketplace edits."
                description="Editorial category tiles with clean borders, subtle shadows, and a softer white palette."
              />
              <div className="hidden items-center gap-2 sm:flex">
                <button className="market-tab">Popular</button>
                <button className="market-tab">Latest</button>
                <button className="market-tab">Trending</button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {promoPanels.map((panel, index) => (
                <motion.article
                  key={panel.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  variants={fadeUp}
                  className="market-card overflow-hidden"
                >
                  <div className="grid min-h-[18rem] gap-0 sm:grid-cols-[1fr_0.92fr]">
                    <div className="flex flex-col justify-between p-6">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-secondary">
                          {panel.eyebrow}
                        </p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-text-primary">
                          {panel.title}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-text-secondary">
                          {panel.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between">
                        <button className="market-button-secondary">
                          {panel.cta}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button className="market-button-secondary h-11 w-11 rounded-xl px-0 py-0">
                          <Heart className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="relative min-h-[15rem] bg-white">
                      <Image
                        src={panel.image}
                        alt={panel.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
