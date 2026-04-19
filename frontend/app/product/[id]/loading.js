import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductDetailsSkeleton from "@/components/ProductDetailsSkeleton";

export default function Loading() {
  return (
    <>
      <Navbar />
      <ProductDetailsSkeleton />
      <Footer />
    </>
  );
}
