import HomePage from "@/src/screens/HomePage";
import { publicProducts } from "@/src/lib/publicCatalog";

export default async function Page() {
  return <HomePage initialProducts={await publicProducts()} />;
}
