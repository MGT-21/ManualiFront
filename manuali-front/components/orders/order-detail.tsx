"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { OrderStatusBadge } from "@/components/orders/order-status-badge"
import { OrderTracking } from "@/components/orders/order-tracking"
import { useOrders } from "@/hooks/use-orders"
import { formatBRL, formatCep, formatDate } from "@/lib/format"
import { paymentLabels } from "@/lib/constants/checkout"

export function OrderDetail({ id }: { id: string }) {
  const { orders, hydrated, setOrderStatus } = useOrders()

  if (!hydrated) {
    return (
      <div className="grid gap-4" role="status" aria-label="Carregando pedido">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    )
  }

  const order = orders.find((item) => item.id === id)

  if (!order) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold">Pedido não encontrado</h1>
        <p className="text-sm text-muted-foreground">
          Não encontramos o pedido #{id} neste dispositivo.
        </p>
        <Button size="lg" render={<Link href="/meus-pedidos" />} nativeButton={false}>
          Voltar para minhas compras
        </Button>
      </div>
    )
  }

  const { address } = order
  const canCancel = order.status === "pendente"

  return (
    <div className="grid gap-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Início</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/meus-pedidos">Minhas compras</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Pedido #{order.id}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Pedido #{order.id}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          Realizado em {formatDate(order.createdAt)}
        </p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Acompanhamento
              </CardTitle>
            </CardHeader>
            <CardContent className="gap-3">
              <OrderTracking status={order.status} />
              {order.status === "cancelado" && (
                <p className="text-sm text-destructive">Este pedido foi cancelado.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Itens do pedido
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-4">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4">
                    <div
                      aria-hidden
                      className="h-14 w-24 shrink-0 rounded-md bg-muted sm:w-40"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qtd. {item.quantity}</p>
                    </div>
                    <span className="shrink-0 text-sm font-medium tabular-nums">
                      {formatBRL(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">Resumo</CardTitle>
            </CardHeader>
            <CardContent className="gap-4">
              <dl className="grid gap-4 text-sm">
                <div className="grid gap-1 sm:grid-cols-[5rem_1fr] sm:gap-4 lg:grid-cols-1 lg:gap-1">
                  <dt className="text-xs uppercase text-muted-foreground">Pagamento</dt>
                  <dd className="font-medium">{paymentLabels[order.payment]}</dd>
                </div>
                <Separator />
                <div className="grid gap-1">
                  <dt className="text-xs uppercase text-muted-foreground">Entrega em</dt>
                  <dd className="font-medium leading-relaxed">
                    {address.endereco}
                    {address.complemento ? `, ${address.complemento}` : ""} —{" "}
                    {address.bairro}, {address.cidade}/{address.uf.toUpperCase()}
                    <br />
                    CEP {formatCep(address.cep)}
                  </dd>
                </div>
              </dl>

              <Separator />

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold">Total</span>
                <span className="font-display text-2xl font-bold tabular-nums text-primary">
                  {formatBRL(order.total)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="gap-3">
              {canCancel && (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full border-primary text-primary hover:bg-primary/5 hover:text-primary"
                      />
                    }
                  >
                    Cancelar pedido
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancelar o pedido #{order.id}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Essa ação não pode ser desfeita. O pedido será marcado como
                        cancelado.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Manter pedido</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => setOrderStatus(order.id, "cancelado")}
                      >
                        Cancelar pedido
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              <Button
                variant="link"
                className="h-auto w-fit p-0 text-muted-foreground hover:text-foreground"
                render={<Link href="/meus-pedidos" />}
                nativeButton={false}
              >
                <ArrowLeft />
                Voltar para minhas compras
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
