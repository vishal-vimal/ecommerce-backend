import ProductDetailsView from "@/components/ProductDetailsView";

export default async function ProductPage({ params }) {
  const resolvedParams = await params;

  return <ProductDetailsView productId={resolvedParams.id} />;
}
