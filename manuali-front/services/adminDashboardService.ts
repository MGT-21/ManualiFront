import api from "@/services/api"

const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1",
).origin

type GeneralMetricsResponse = {
  totalVendas: number
  totalPedidos: number
  totalUsuarios: number
  "totalArtesãos": number
  produtosAtivos: number
  pedidosPendentes: number
}

export interface AdminDashboardMetrics {
  totalOrderValue: number
  totalOrders: number
  consumers: number
  artisans: number
  activeProducts: number
  deliveredOrders: number
  notDeliveredOrders: number
}

export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  const { data } = await api.get<GeneralMetricsResponse>(
    `${apiOrigin}/api/admin/metricas/geral`,
  )

  const metrics = {
    totalOrderValue: data.totalVendas,
    totalOrders: data.totalPedidos,
    consumers: data.totalUsuarios,
    artisans: data["totalArtesãos"],
    activeProducts: data.produtosAtivos,
    notDeliveredOrders: data.pedidosPendentes,
    deliveredOrders: data.totalPedidos - data.pedidosPendentes,
  }

  const counts = [
    metrics.totalOrders,
    metrics.consumers,
    metrics.artisans,
    metrics.activeProducts,
    metrics.deliveredOrders,
    metrics.notDeliveredOrders,
  ]

  if (
    !Number.isFinite(metrics.totalOrderValue) ||
    metrics.totalOrderValue < 0 ||
    !counts.every((value) => Number.isSafeInteger(value) && value >= 0) ||
    metrics.notDeliveredOrders > metrics.totalOrders
  ) {
    throw new Error("A API retornou métricas administrativas inválidas.")
  }

  return metrics
}
