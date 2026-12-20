import ProductPage from "@/src/screens/ProductPage";
import { publicProduct } from "@/src/lib/publicCatalog";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductPage initialProduct={await publicProduct(id)} />;
}
