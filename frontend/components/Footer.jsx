import { Instagram, Twitter, Youtube } from "lucide-react";
import Link from "next/link";

const footerColumns = [
  {
    title: "Shop",
    links: ["New arrivals", "Featured", "Travel edit", "Gift cards"],
  },
  {
    title: "Support",
    links: ["Contact", "Shipping", "Returns", "Order tracking"],
  },
  {
    title: "Company",
    links: ["About", "Journal", "Careers", "Press"],
  },
];

export default function Footer() {
  const socialLinks = [
    { label: "Instagram", icon: Instagram },
    { label: "Twitter", icon: Twitter },
    { label: "Youtube", icon: Youtube },
  ];

  return (
    <footer className="border-t border-gray-200 bg-secondary">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="text-2xl font-semibold tracking-tight text-text-primary">
            artisan lane
          </Link>
          <p className="mt-4 max-w-md text-sm leading-7 text-text-secondary">
            A refined marketplace for thoughtful gifting, handmade finds, and product stories that feel personal.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {socialLinks.map(({ label, icon: Icon }) => (
              <a
                key={label}
                href="#"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-gray-200 bg-white text-text-secondary shadow-sm transition hover:text-text-primary hover:shadow-md"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-medium text-text-primary">{column.title}</h3>
              <ul className="mt-4 space-y-3 text-sm text-text-secondary">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="transition hover:text-text-primary">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-200 px-4 py-5 text-center text-xs uppercase tracking-[0.18em] text-text-secondary">
        Copyright 2026 artisan lane. All rights reserved.
      </div>
    </footer>
  );
}
