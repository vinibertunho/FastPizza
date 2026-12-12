import type { ReactNode } from "react";
import PublicStoreShell from "../../src/components/PublicStoreShell";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <PublicStoreShell>{children}</PublicStoreShell>;
}
