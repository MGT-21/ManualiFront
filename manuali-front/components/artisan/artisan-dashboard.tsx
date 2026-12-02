"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import axios from "axios"
import {
  CircleAlert,
  CircleDollarSign,
  Package,
  ShoppingBag,
} from "lucide-react"
import { ArtisanPageLayout } from "@/components/artisan/artisan-page-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getArtisanDashboard } from "@/services/artisanDashboardService"
import type { ProductApiData } from "@/types/product"

type DashboardState =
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
      return "Sua sessão expirou. Entre novamente para acessar o painel."
    }
    return error.response?.data?.erro ?? "Não foi possível carregar os dados do painel."
  }
  return error instanceof Error
    ? error.message
    : "Não foi possível carregar os dados do painel."
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string
  value: string
  detail: string
  icon: typeof Package
}) {
  return (
    <Card className="gap-3 p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="font-display text-2xl font-semibold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </Card>
  )
}

export function ArtisanDashboard() {
  const [dashboard, setDashboard] = useState<DashboardState>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getArtisanDashboard()
      .then(({ profile, products }) => {
        if (active) setDashboard({ status: "ready", profile, products })
      })
      .catch((error: unknown) => {
        if (active) setDashboard({ status: "error", message: getErrorMessage(error) })
      })

    return () => {
      active = false
    }
  }, [retryCount])

  const profile = dashboard.status === "ready" ? dashboard.profile : undefined
  const sidebarUser = profile
    ? {
        name: profile.nomeCompleto || "Artesão",
        email: profile.enderecoEmail || "",
      }
    : undefined
  const firstName = profile?.nomeCompleto?.trim().split(/\s+/)[0] || "artesão"
  const productCount =
    dashboard.status === "ready"
      ? dashboard.products.length
      : 0

  return (
    <ArtisanPageLayout title="Painel do artesão" user={sidebarUser}>
          <section className="grid gap-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Olá, {firstName}!
            </h1>
            <p className="text-sm text-muted-foreground">
              Acompanhe o desempenho e a atividade da sua loja.
            </p>
          </section>

          {dashboard.status === "loading" ? (
            <p role="status" className="text-sm text-muted-foreground">
              Carregando dados do painel...
            </p>
          ) : dashboard.status === "error" ? (
            <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
                <div>
                  <h2 className="font-semibold">Não foi possível carregar o painel</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{dashboard.message}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDashboard({ status: "loading" })
                  setRetryCount((count) => count + 1)
                }}
              >
                Tentar novamente
              </Button>
            </Card>
          ) : (
            <>
              <section
                aria-label="Resumo de vendas"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
              >
                <MetricCard
                  label="Vendas"
                  value="—"
                  detail="O resumo das vendas da sua loja aparecerá aqui em breve."
                  icon={ShoppingBag}
                />
                <MetricCard
                  label="Faturamento"
                  value="—"
                  detail="O faturamento da sua loja aparecerá aqui em breve."
                  icon={CircleDollarSign}
                />
                <MetricCard
                  label="Itens vendidos"
                  value="—"
                  detail="A quantidade de itens vendidos aparecerá aqui em breve."
                  icon={Package}
                />
              </section>

              <section className="grid gap-4">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold tracking-tight">
                      Produtos mais vendidos
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Veja quais produtos estão conquistando seus clientes.
                    </p>
                  </div>
                </div>
                <Card className="flex items-start gap-3 p-4 text-sm text-muted-foreground sm:p-5">
                  <ShoppingBag className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <div className="grid gap-2">
                    <p>
                      O ranking dos produtos ficará disponível assim que o histórico de
                      vendas da loja puder ser exibido.
                    </p>
                    <p>
                      {productCount} {productCount === 1 ? "produto cadastrado" : "produtos cadastrados"} na sua loja.
                    </p>
                    <Button
                      variant="link"
                      nativeButton={false}
                      render={<Link href="/artesao/produtos" />}
                      className="h-auto justify-start p-0"
                    >
                      Ver produtos
                    </Button>
                  </div>
                </Card>
              </section>
            </>
          )}
    </ArtisanPageLayout>
  )
}
