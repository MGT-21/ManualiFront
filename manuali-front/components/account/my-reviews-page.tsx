"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import axios from "axios"
import { CircleAlert, Star } from "lucide-react"
import { StorefrontShell } from "@/components/layout/storefront-shell"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getCurrentAccount } from "@/services/accountService"

type PageState =
  | { status: "loading" }
  | { status: "error"; message: string; needsLogin: boolean }
  | { status: "ready" }

function getError(error: unknown) {
  if (axios.isAxiosError<{ erro?: string; mensagem?: string }>(error)) {
    if (error.response?.status === 401) {
      return {
        message: "Entre na sua conta para acessar suas avaliações.",
        needsLogin: true,
      }
    }

    return {
      message:
        error.response?.data?.erro ??
        error.response?.data?.mensagem ??
        "Não foi possível validar sua conta.",
      needsLogin: false,
    }
  }

  return {
    message:
      error instanceof Error
        ? error.message
        : "Não foi possível validar sua conta.",
    needsLogin: false,
  }
}

export function MyReviewsPage() {
  const [page, setPage] = useState<PageState>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getCurrentAccount()
      .then(() => {
        if (active) setPage({ status: "ready" })
      })
      .catch((error: unknown) => {
        if (active) setPage({ status: "error", ...getError(error) })
      })

    return () => {
      active = false
    }
  }, [retryCount])

  return (
    <StorefrontShell>
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Minhas avaliações
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Consulte as notas que você atribuiu aos produtos.
          </p>
        </header>

        {page.status === "loading" ? (
          <p role="status" className="py-8 text-sm text-muted-foreground">
            Verificando sua conta...
          </p>
        ) : page.status === "error" ? (
          <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CircleAlert
                className="mt-0.5 size-5 shrink-0 text-destructive"
                aria-hidden
              />
              <div>
                <h2 className="font-semibold">
                  {page.needsLogin
                    ? "Entre para continuar"
                    : "Não foi possível validar sua conta"}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{page.message}</p>
              </div>
            </div>
            {page.needsLogin ? (
              <Button nativeButton={false} render={<Link href="/login" />}>
                Entrar
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setPage({ status: "loading" })
                  setRetryCount((count) => count + 1)
                }}
              >
                Tentar novamente
              </Button>
            )}
          </Card>
        ) : (
          <>
            <Card className="flex flex-col items-center gap-4 px-5 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <Star className="size-6" aria-hidden />
              </span>
              <div className="grid max-w-xl gap-2">
                <h2 className="font-display text-xl font-semibold">
                  Suas avaliações individuais ainda não estão disponíveis
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Suas notas aparecerão aqui assim que o histórico de avaliações estiver
                  disponível. Enquanto isso, você pode avaliar os produtos direto nas
                  páginas de cada peça.
                </p>
              </div>
              <Button nativeButton={false} render={<Link href="/acervo" />}>
                Explorar produtos
              </Button>
            </Card>
          </>
        )}
      </main>
    </StorefrontShell>
  )
}
