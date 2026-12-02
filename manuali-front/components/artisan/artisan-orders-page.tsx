"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { CircleAlert, ShoppingBag } from "lucide-react"
import { ArtisanPageLayout } from "@/components/artisan/artisan-page-layout"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getArtisanProfile } from "@/services/artisanDashboardService"

type PageState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready"
      profile: Awaited<ReturnType<typeof getArtisanProfile>>
    }

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ erro?: string }>(error)) {
    if (error.response?.status === 401) {
      return "Sua sessão expirou. Entre novamente para acessar os pedidos."
    }
    return error.response?.data?.erro ?? "Não foi possível validar sua sessão."
  }
  return error instanceof Error
    ? error.message
    : "Não foi possível validar sua sessão."
}

export function ArtisanOrdersPage() {
  const [page, setPage] = useState<PageState>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getArtisanProfile()
      .then((profile) => {
        if (active) setPage({ status: "ready", profile })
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

  return (
    <ArtisanPageLayout title="Pedidos" user={user}>
      <section className="grid gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
          Pedidos
        </h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe os pedidos feitos na sua loja.
        </p>
      </section>

      {page.status === "loading" ? (
        <p role="status" className="text-sm text-muted-foreground">
          Validando sua sessão...
        </p>
      ) : page.status === "error" ? (
        <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
            <div>
              <h2 className="font-semibold">Não foi possível abrir os pedidos</h2>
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
        <Card className="flex flex-col items-center gap-4 px-5 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <ShoppingBag className="size-6" aria-hidden />
          </span>
          <div className="grid max-w-xl gap-2">
            <h2 className="font-display text-xl font-semibold">
              A lista de pedidos ainda não está disponível
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A lista de pedidos da sua loja estará disponível em breve.
            </p>
            <p className="text-xs text-muted-foreground">
              Enquanto isso, você pode acompanhar seus produtos e manter o estoque atualizado.
            </p>
          </div>
        </Card>
      )}
    </ArtisanPageLayout>
  )
}
