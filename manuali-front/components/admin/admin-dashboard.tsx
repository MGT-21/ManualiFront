"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import {
  CircleAlert,
  Handshake,
  Package,
  ShoppingBag,
  TrendingUp,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { AdminSidebar } from "@/components/layout/admin-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import {
  getAdminDashboardMetrics,
  type AdminDashboardMetrics,
} from "@/services/adminDashboardService"

type DashboardState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready"
      metrics: AdminDashboardMetrics
      updatedAt: Date
    }

const sidebarStyle = {
  "--sidebar-width": "calc(var(--spacing) * 72)",
  "--header-height": "calc(var(--spacing) * 12)",
} as React.CSSProperties

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ erro?: string }>(error)) {
    if (error.response?.status === 401) {
      return "Sua sessão expirou. Entre novamente para acessar o painel."
    }
    return error.response?.data?.erro ?? "Não foi possível carregar as métricas."
  }
  return error instanceof Error
    ? error.message
    : "Não foi possível carregar as métricas."
}

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value)
}

function MetricCard({
  id,
  label,
  value,
  detail,
  icon: Icon,
}: {
  id: string
  label: string
  value: string
  detail: string
  icon: LucideIcon
}) {
  return (
    <Card id={id} className="gap-3 p-4 shadow-sm sm:p-5">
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

function OrdersByStatus({
  delivered,
  notDelivered,
}: {
  delivered: number
  notDelivered: number
}) {
  const total = delivered + notDelivered
  const circumference = 2 * Math.PI * 43
  const deliveredLength = total > 0 ? (delivered / total) * circumference : 0
  const deliveredPercentage = total > 0 ? Math.round((delivered / total) * 100) : 0
  const notDeliveredPercentage = total > 0 ? 100 - deliveredPercentage : 0

  return (
    <Card id="vendas" className="gap-4 p-4 shadow-sm sm:p-5">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight">
          Entregues e sem entrega confirmada
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Resumo da situação dos pedidos registrados.
        </p>
      </div>
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
        <div className="relative size-44 shrink-0">
          <svg
            viewBox="0 0 100 100"
            className="size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke="var(--muted)"
              strokeWidth="12"
            />
            {total > 0 && (
              <circle
                cx="50"
                cy="50"
                r="43"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="12"
                strokeDasharray={`${deliveredLength} ${circumference}`}
                strokeLinecap="butt"
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-semibold">
              {formatNumber(total)}
            </span>
            <span className="text-xs text-muted-foreground">pedidos</span>
          </div>
        </div>
        <div className="grid w-full gap-4 sm:max-w-52">
          <div className="flex items-start gap-2">
            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3 text-sm">
                <span>Entregues</span>
                <span className="font-medium">{formatNumber(delivered)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {deliveredPercentage}% dos pedidos
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <span className="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground/50" />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3 text-sm">
                <span>Sem entrega confirmada</span>
                <span className="font-medium">{formatNumber(notDelivered)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {notDeliveredPercentage}% dos pedidos
              </p>
            </div>
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        O grupo sem entrega confirmada reúne pedidos em andamento ou cancelados.
      </p>
    </Card>
  )
}

function SalesHistory({ totalOrderValue }: { totalOrderValue: number }) {
  return (
    <Card id="relatorios" className="gap-4 p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            Visão do valor dos pedidos
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Valor total registrado: {formatCurrency(totalOrderValue)}
          </p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Visão consolidada
        </span>
      </div>
      <div className="relative flex min-h-56 items-center justify-center overflow-hidden rounded-lg border bg-muted/15 px-6 py-8">
        <div className="absolute inset-x-4 inset-y-8 flex flex-col justify-between" aria-hidden>
          <span className="border-t border-dashed" />
          <span className="border-t border-dashed" />
          <span className="border-t border-dashed" />
          <span className="border-t border-dashed" />
        </div>
        <div className="relative z-10 flex max-w-sm flex-col items-center gap-3 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <TrendingUp className="size-5" aria-hidden />
          </span>
          <p className="text-sm font-medium">Acompanhe as vendas ao longo do tempo</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            A evolução por período estará disponível em uma próxima atualização.
          </p>
        </div>
      </div>
    </Card>
  )
}

export function AdminDashboard() {
  const [dashboard, setDashboard] = useState<DashboardState>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    getAdminDashboardMetrics()
      .then((metrics) => {
        if (active) setDashboard({ status: "ready", metrics, updatedAt: new Date() })
      })
      .catch((error: unknown) => {
        if (active) setDashboard({ status: "error", message: getErrorMessage(error) })
      })

    return () => {
      active = false
    }
  }, [retryCount])

  return (
    <SidebarProvider style={sidebarStyle}>
      <AdminSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Painel administrativo" />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-7 px-4 py-6 sm:px-6 md:gap-9 md:py-9">
          <section
            id="inicio"
            className="flex flex-wrap items-end justify-between gap-4"
          >
            <div className="grid gap-1">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Olá, Admin!
              </h1>
              <p className="text-sm text-muted-foreground">
                Aqui está um resumo da plataforma.
              </p>
            </div>
            {dashboard.status === "ready" && (
              <p className="text-xs text-muted-foreground">
                Última atualização{" "}
                {dashboard.updatedAt.toLocaleString("pt-BR", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            )}
          </section>

          {dashboard.status === "loading" ? (
            <p role="status" className="text-sm text-muted-foreground">
              Carregando métricas administrativas...
            </p>
          ) : dashboard.status === "error" ? (
            <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
                <div>
                  <h2 className="font-semibold">Não foi possível carregar o painel</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {dashboard.message}
                  </p>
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
                aria-label="Resumo da plataforma"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                <MetricCard
                  id="vendas-total"
                  label="Valor total dos pedidos"
                  value={formatCurrency(dashboard.metrics.totalOrderValue)}
                  detail="Soma dos valores dos pedidos registrados"
                  icon={TrendingUp}
                />
                <MetricCard
                  id="pedidos"
                  label="Total de pedidos"
                  value={formatNumber(dashboard.metrics.totalOrders)}
                  detail="Pedidos registrados na plataforma"
                  icon={ShoppingBag}
                />
                <Card
                  id="usuarios"
                  className="gap-3 p-4 shadow-sm sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-muted-foreground">
                      Compradores e artesãos
                    </p>
                    <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <UsersRound className="size-4" aria-hidden />
                    </span>
                  </div>
                  <p className="font-display text-2xl font-semibold tracking-tight">
                    {formatNumber(
                      dashboard.metrics.consumers + dashboard.metrics.artisans,
                    )}
                  </p>
                  <div className="grid gap-1 text-xs text-muted-foreground">
                    <p className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <UsersRound className="size-3.5" aria-hidden />
                        Compradores
                      </span>
                      <span className="font-medium text-foreground">
                        {formatNumber(dashboard.metrics.consumers)}
                      </span>
                    </p>
                    <p id="artesaos" className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <Handshake className="size-3.5" aria-hidden />
                        Artesãos
                      </span>
                      <span className="font-medium text-foreground">
                        {formatNumber(dashboard.metrics.artisans)}
                      </span>
                    </p>
                  </div>
                </Card>
                <MetricCard
                  id="produtos"
                  label="Produtos ativos"
                  value={formatNumber(dashboard.metrics.activeProducts)}
                  detail="Produtos publicados na vitrine"
                  icon={Package}
                />
              </section>

              <section
                aria-label="Relatórios da plataforma"
                className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.9fr)]"
              >
                <SalesHistory totalOrderValue={dashboard.metrics.totalOrderValue} />
                <OrdersByStatus
                  delivered={dashboard.metrics.deliveredOrders}
                  notDelivered={dashboard.metrics.notDeliveredOrders}
                />
              </section>
            </>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
