import MenuPage from "@/src/screens/MenuPage";
import { publicProducts } from "@/src/lib/publicCatalog";

export default async function Page() {
  return <MenuPage initialProducts={await publicProducts()} />;
}
