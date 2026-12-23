import type { ReactNode } from "react";
import { CatalogStateProvider } from "@/components/storefront/catalog-state";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#f6f5ef] bg-[url('/luum-paper.svg')]">
      <CatalogStateProvider>{children}</CatalogStateProvider>
    </div>
  );
}
