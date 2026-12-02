"use client"

import Link from "next/link"
import { ChevronRight, PackageOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { OrderStatusBadge } from "@/components/orders/order-status-badge"
import { useOrders } from "@/hooks/use-orders"
import { formatBRL, formatDate } from "@/lib/format"

export function OrdersList() {
  const { orders, hydrated } = useOrders()

  return (
    <div className="grid gap-6">
      <div className="grid gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          Minhas compras
        </h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe os pedidos que você já fez.
        </p>
      </div>

      {!hydrated ? (
        <div className="grid gap-3" role="status" aria-label="Carregando pedidos">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <PackageOpen className="size-10 text-muted-foreground" aria-hidden />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold">
              Você ainda não fez nenhuma compra
            </h2>
            <p className="text-sm text-muted-foreground">
              Quando você finalizar um pedido, ele aparece aqui.
            </p>
          </div>
          <Button size="lg" render={<Link href="/acervo" />} nativeButton={false}>
            Ver acervo
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {orders.map((order) => {
            const totalItems = order.items.reduce((acc, item) => acc + item.quantity, 0)

            return (
              <li key={order.id}>
                <Link
                  href={`/meus-pedidos/${order.id}`}
                  className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Card className="flex-row items-center gap-4 px-5 transition-colors hover:bg-muted/40">
                    <div className="grid min-w-0 flex-1 gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-semibold text-foreground">
                          Pedido #{order.id}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {formatDate(order.createdAt)} ·{" "}
                        {totalItems === 1 ? "1 item" : `${totalItems} itens`}
                      </p>
                    </div>
                    <span className="font-display text-lg font-bold tabular-nums text-primary">
                      {formatBRL(order.total)}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                  </Card>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
