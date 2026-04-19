import { Inter } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "artisan lane",
  description: "Clean premium ecommerce marketplace built with Next.js and Tailwind CSS.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} bg-background text-text-primary antialiased`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
