"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { CircleAlert, Search, Store } from "lucide-react"
import { ProductImage } from "@/components/product/product-image"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  getPublicArtisanStores,
  type ArtisanStorefront,
} from "@/services/artisanStorefrontService"
import { getPaginationItems } from "@/lib/pagination"

type PageState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; stores: ArtisanStorefront[] }

const STORES_PER_PAGE = 9

function getStoreLabel(artisanId: string) {
  return `Artesão #${artisanId.slice(0, 8)}`
}

export function ArtisanStoresPage() {
  const [page, setPage] = useState<PageState>({ status: "loading" })
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getPublicArtisanStores()
      .then((stores) => {
        if (active) setPage({ status: "ready", stores })
      })
      .catch((error: unknown) => {
        console.error("Erro ao carregar lojas de artesãos:", error)
        if (active) setPage({ status: "error" })
      })

    return () => {
      active = false
    }
  }, [retryCount])

  const visibleStores = useMemo(() => {
    if (page.status !== "ready") return []
    const term = search.trim().toLocaleLowerCase("pt-BR")

    return page.stores.filter((store) => {
      if (!term) return true
      const searchableContent = [
        store.artisanId,
        ...store.products.flatMap((product) => [
          product.nome,
          product.categoria,
        ]),
      ]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
      return searchableContent.includes(term)
    })
  }, [page, search])

  const totalPages = Math.max(1, Math.ceil(visibleStores.length / STORES_PER_PAGE))
  const pageNumber = Math.min(currentPage, totalPages)
  const paginatedStores = visibleStores.slice(
    (pageNumber - 1) * STORES_PER_PAGE,
    pageNumber * STORES_PER_PAGE,
  )

  function goToPage(destination: number) {
    setCurrentPage(destination)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">
          Lojas de artesãos
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Conheça os ateliês e encontre peças feitas por artesãos pernambucanos.
        </p>
      </header>

      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setCurrentPage(1)
          }}
          placeholder="Buscar por artesão, produto ou categoria..."
          aria-label="Buscar lojas"
          className="h-10 bg-muted pl-9"
        />
      </div>

      {page.status === "loading" ? (
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">
          Carregando lojas...
        </p>
      ) : page.status === "error" ? (
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <CircleAlert className="size-8 text-destructive" aria-hidden />
          <div className="grid gap-1">
            <h2 className="font-semibold">Não foi possível carregar as lojas</h2>
            <p className="text-sm text-muted-foreground">
              Tente novamente em alguns instantes.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setPage({ status: "loading" })
              setRetryCount((count) => count + 1)
            }}
          >
            Tentar novamente
          </Button>
        </Card>
      ) : visibleStores.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <Store className="size-8 text-muted-foreground" aria-hidden />
          <div className="grid gap-1">
            <h2 className="font-semibold">
              {page.stores.length === 0
                ? "Ainda não há lojas com produtos disponíveis"
                : "Nenhuma loja encontrada"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {page.stores.length === 0
                ? "As lojas aparecem aqui quando seus artesãos publicam produtos ativos."
                : "Tente buscar por outro artesão, produto ou categoria."}
            </p>
          </div>
        </Card>
      ) : (
        <section className="space-y-4" aria-live="polite">
          <p className="text-sm text-muted-foreground">
            {visibleStores.length === 1
              ? "1 loja encontrada"
              : `${visibleStores.length} lojas encontradas`}
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedStores.map((store) => {
              const featuredProduct = store.products[0]
              const categories = [
                ...new Set(
                  store.products
                    .map((product) => product.categoria)
                    .filter(Boolean),
                ),
              ]

              return (
                <Link
                  key={store.artisanId}
                  href={`/lojas/${encodeURIComponent(store.artisanId)}`}
                  className="group"
                >
                  <Card className="h-full gap-0 overflow-hidden p-0 transition-colors group-hover:bg-muted/40">
                    <ProductImage
                      src={featuredProduct.fotos[0]}
                      alt=""
                      className="aspect-video w-full"
                    />
                    <div className="grid gap-3 p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                          <Store className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate font-semibold">
                            {getStoreLabel(store.artisanId)}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            {store.products.length}{" "}
                            {store.products.length === 1
                              ? "produto disponível"
                              : "produtos disponíveis"}
                          </p>
                        </div>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {categories.length > 0
                          ? categories.slice(0, 2).join(" · ")
                          : "Peças artesanais"}
                      </p>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    text="Anterior"
                    aria-disabled={pageNumber <= 1}
                    className={pageNumber <= 1 ? "pointer-events-none opacity-50" : undefined}
                    onClick={() => goToPage(Math.max(1, pageNumber - 1))}
                  />
                </PaginationItem>
                {getPaginationItems(pageNumber, totalPages).map((item, index) => (
                  <PaginationItem key={`${item}-${index}`}>
                    {item === "ellipsis" ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        isActive={item === pageNumber}
                        onClick={() => goToPage(item)}
                      >
                        {item}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    text="Próxima"
                    aria-disabled={pageNumber >= totalPages}
                    className={pageNumber >= totalPages ? "pointer-events-none opacity-50" : undefined}
                    onClick={() => goToPage(Math.min(totalPages, pageNumber + 1))}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </section>
      )}
    </main>
  )
}
