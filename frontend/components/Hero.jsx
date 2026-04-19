"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative isolate min-h-[92vh] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_24%),radial-gradient(circle_at_80%_20%,rgba(149,163,255,0.12),transparent_22%),linear-gradient(180deg,rgba(11,11,15,0.12),rgba(11,11,15,0.94))]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="mx-auto grid min-h-[92vh] max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10"
        >
          <p className="text-xs uppercase tracking-[0.36em] text-text-secondary">
            Designed for modern rituals
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl leading-[0.96] text-text-primary sm:text-6xl xl:text-7xl">
            Premium essentials shaped with quiet confidence.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-text-secondary sm:text-lg">
            A dark luxury storefront for curated bottles, travel gear, and daily objects that deserve a flagship presentation.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <button className="glass-button px-7 py-4 font-medium">
              Shop the collection
              <ArrowRight className="h-4 w-4" />
            </button>
            <button className="glass-button px-7 py-4">
              Discover our story
            </button>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            {[
              ["48h", "priority dispatch"],
              ["24", "handpicked drops"],
              ["4.9", "member rating"],
            ].map(([value, label]) => (
              <div key={label} className="glass-card rounded-3xl p-5">
                <p className="text-3xl text-text-primary">{value}</p>
                <p className="mt-2 text-sm text-text-secondary">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="relative"
        >
          <div className="absolute -left-10 top-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-6 right-0 h-56 w-56 rounded-full bg-indigo-300/10 blur-3xl" />
          <div className="glass-panel relative overflow-hidden rounded-[36px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.04),rgba(11,11,15,0.25))]" />
            <div className="relative aspect-[4/5]">
              <Image
                src="/assets/hero-bottle.svg"
                alt="Premium bottle showcase"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
