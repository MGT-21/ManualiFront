"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import axios from "axios"
import { CircleAlert, PackagePlus, Store } from "lucide-react"
import { ArtisanPageLayout } from "@/components/artisan/artisan-page-layout"
import { ProductCard } from "@/components/product/product-card"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getArtisanDashboard } from "@/services/artisanDashboardService"
import type { ProductApiData } from "@/types/product"

type PageState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready"
      profile: Awaited<ReturnType<typeof getArtisanDashboard>>["profile"]
      products: ProductApiData[]
    }

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ erro?: string }>(error)) {
    if (error.response?.status === 401) {
      return "Sua sessão expirou. Entre novamente para acessar sua loja."
    }
    return error.response?.data?.erro ?? "Não foi possível carregar os dados da loja."
  }
  return error instanceof Error
    ? error.message
    : "Não foi possível carregar os dados da loja."
}

export function ArtisanStorePage() {
  const [page, setPage] = useState<PageState>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getArtisanDashboard()
      .then(({ profile, products }) => {
        if (active) setPage({ status: "ready", profile, products })
      })
      .catch((error: unknown) => {
        if (active) setPage({ status: "error", message: getErrorMessage(error) })
      })

    return () => {
      active = false
    }
  }, [retryCount])

  const user =
    page.status === "ready"
      ? {
          name: page.profile.nomeCompleto || "Artesão",
          email: page.profile.enderecoEmail || "",
        }
      : undefined
  const activeProducts =
    page.status === "ready"
      ? page.products.filter((product) => product.ativo)
      : []

  return (
    <ArtisanPageLayout title="Minha loja" user={user}>
      <section className="grid gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          Minha loja
        </h1>
        <p className="text-sm text-muted-foreground">
          Confira como sua vitrine aparece na Manuali.
        </p>
      </section>

      {page.status === "loading" ? (
        <p role="status" className="text-sm text-muted-foreground">
          Carregando informações da loja...
        </p>
      ) : page.status === "error" ? (
        <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
            <div>
              <h2 className="font-semibold">Não foi possível carregar sua loja</h2>
              <p className="mt-1 text-sm text-muted-foreground">{page.message}</p>
            </div>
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
      ) : (
        <>
          <Card className="flex items-start gap-4 p-5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Store className="size-5" aria-hidden />
            </span>
            <div className="grid gap-1">
              <h2 className="font-display text-xl font-semibold">
                {page.profile.nomeCompleto || "Ateliê do artesão"}
              </h2>
              <p className="text-sm text-muted-foreground">Artesão Manuali</p>
            </div>
          </Card>

          <section className="grid gap-4 md:grid-cols-2">
            <Card className="gap-2 p-5">
              <h2 className="font-display text-lg font-semibold">Apresentação</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                A apresentação do ateliê ainda não está disponível na API.
              </p>
            </Card>
            <Card className="gap-2 p-5">
              <h2 className="font-display text-lg font-semibold">Técnicas</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                As técnicas artesanais ainda não estão disponíveis na API.
              </p>
            </Card>
          </section>

          <section className="grid gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold tracking-tight">
                  Produtos da loja
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Produtos ativos cadastrados no seu ateliê.
                </p>
              </div>
              <Button
                nativeButton={false}
                render={<Link href="/artesao/produtos/novo" />}
              >
                <PackagePlus aria-hidden />
                Cadastrar produto
              </Button>
            </div>

            {activeProducts.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-8 text-center">
                <PackagePlus className="size-8 text-muted-foreground" aria-hidden />
                <div className="grid gap-1">
                  <h3 className="font-semibold">Sua loja ainda não tem produtos ativos</h3>
                  <p className="text-sm text-muted-foreground">
                    Cadastre ou ative um produto para ele aparecer na vitrine.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {activeProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    nome={product.nome}
                    descricao={product.descricao}
                    preco={product.preco}
                    fotos={product.fotos}
                    avaliacao={product.avaliacao}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </ArtisanPageLayout>
  )
}
