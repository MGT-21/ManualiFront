import { Suspense } from "react";
import { CatalogPage } from "@/components/catalog/catalog-page";
import { StorefrontShell } from "@/components/layout/storefront-shell";

export default function AcervoPage() {
  return (
    <StorefrontShell showHeaderSearch={false}>
      <Suspense
        fallback={
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
            <p role="status" className="text-sm text-muted-foreground">
              Carregando acervo...
            </p>
          </main>
        }
      >
        <CatalogPage />
      </Suspense>
    </StorefrontShell>
  );
}
