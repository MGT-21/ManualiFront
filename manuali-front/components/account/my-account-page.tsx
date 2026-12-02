"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import axios from "axios"
import { CircleAlert, Mail, UserRound } from "lucide-react"
import { StorefrontShell } from "@/components/layout/storefront-shell"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  getCurrentAccount,
  type AccountProfile,
} from "@/services/accountService"

type PageState =
  | { status: "loading" }
  | { status: "error"; message: string; needsLogin: boolean }
  | { status: "ready"; account: AccountProfile }

function getError(error: unknown) {
  if (axios.isAxiosError<{ erro?: string; mensagem?: string }>(error)) {
    if (error.response?.status === 401) {
      return {
        message: "Entre na sua conta para visualizar seus dados.",
        needsLogin: true,
      }
    }

    return {
      message:
        error.response?.data?.erro ??
        error.response?.data?.mensagem ??
        "Não foi possível carregar sua conta.",
      needsLogin: false,
    }
  }

  return {
    message:
      error instanceof Error
        ? error.message
        : "Não foi possível carregar sua conta.",
    needsLogin: false,
  }
}

function getRoleLabel(role: AccountProfile["papelUsuario"]) {
  if (role === "ARTESAO") return "Artesão"
  if (role === "ADMIN") return "Administrador"
  return "Comprador"
}

export function MyAccountPage() {
  const [page, setPage] = useState<PageState>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getCurrentAccount()
      .then((account) => {
        if (active) setPage({ status: "ready", account })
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
            Minha conta
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Consulte os dados associados à sua conta Manuali.
          </p>
        </header>

        {page.status === "loading" ? (
          <p role="status" className="py-8 text-sm text-muted-foreground">
            Carregando dados da conta...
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
                    ? "Sua conta precisa de uma sessão ativa"
                    : "Não foi possível carregar sua conta"}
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
            <Card className="gap-5 p-5 sm:p-7">
              <div className="flex items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <UserRound className="size-7" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-semibold">
                    {page.account.nomeCompleto || "Nome não informado"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {getRoleLabel(page.account.papelUsuario)}
                  </p>
                </div>
              </div>

              <dl className="grid gap-4 border-t pt-5 sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">Nome completo</dt>
                  <dd className="font-medium">
                    {page.account.nomeCompleto || "Não informado"}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="size-4" aria-hidden />
                    E-mail
                  </dt>
                  <dd className="break-all font-medium">
                    {page.account.enderecoEmail || "Não informado"}
                  </dd>
                </div>
              </dl>
            </Card>

            <p className="text-sm text-muted-foreground">
              Aqui estão os dados da sua conta. A edição das informações ainda não está
              disponível.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button nativeButton={false} render={<Link href="/meus-pedidos" />}>
                Minhas compras
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/minhas-avaliacoes" />}
              >
                Minhas avaliações
              </Button>
            </div>
          </>
        )}
      </main>
    </StorefrontShell>
  )
}
