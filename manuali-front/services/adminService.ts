import api from "@/services/api"

const apiOrigin = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1",
).origin

const ADMIN_PRODUCTS_PAGE_SIZE = 100

export interface AdminSalesMetrics {
  totalOrders: number
  totalSales: number
  completedOrders: number
  notDeliveredOrders: number
  averageOrderValue: number
}

export interface AdminProductMetrics {
  totalProducts: number
  activeProducts: number
  inactiveProducts: number
  totalStock: number
}

export interface AdminConsumerMetrics {
  totalUsers: number
  buyersWithOrders: number
}

export interface AdminUser {
  id: string
  username: string
  email: string
}

export interface AdminArtisan {
  id: string
  username: string
  municipio: string
  statusCuradoria: string
}

export interface AdminProduct {
  id: string
  nome: string
  preco: number
  estoque: number
  ativo: boolean
  categoria: string
}

type SalesMetricsResponse = {
  totalPedidos: number
  totalVendas: number
  pedidosEntregues: number
  pedidosPendentes: number
  ticketMedio: number
}

type ProductMetricsResponse = {
  totalProdutos: number
  produtosAtivos: number
  produtosInativos: number
  estoqueTotal: number
}

type ConsumerMetricsResponse = {
  totalUsuarios: number
  totalCompradores: number
}

type ArtisanMetricsResponse = {
  "totalArtesãos": number
  artesaos: Array<{
    id: string
    username: string
    municipio: string
    statusCuradoria: string
  }>
}

type ProductResponse = AdminProduct

function requireNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`A API retornou um valor inválido para ${field}.`)
  }
  return value
}

function requireCount(value: unknown, field: string): number {
  const count = requireNumber(value, field)
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error(`A API retornou uma contagem inválida para ${field}.`)
  }
  return count
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new Error(`A API retornou um valor inválido para ${field}.`)
  }
  return value
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function apiError<T>(value: T, isValid: boolean, message: string): T {
  if (!isValid) throw new Error(message)
  return value
}

export async function getAdminSalesMetrics(): Promise<AdminSalesMetrics> {
  const { data } = await api.get<SalesMetricsResponse>(
    `${apiOrigin}/api/admin/metricas/vendas`,
  )

  const metrics = {
    totalOrders: requireCount(data.totalPedidos, "total de pedidos"),
    totalSales: requireNumber(data.totalVendas, "valor total dos pedidos"),
    completedOrders: requireCount(data.pedidosEntregues, "pedidos entregues"),
    notDeliveredOrders: requireCount(data.pedidosPendentes, "pedidos sem entrega confirmada"),
    averageOrderValue: requireNumber(data.ticketMedio, "valor médio por pedido"),
  }

  const expectedAverage =
    metrics.totalOrders > 0 ? metrics.totalSales / metrics.totalOrders : 0

  if (
    metrics.totalSales < 0 ||
    metrics.averageOrderValue < 0 ||
    metrics.completedOrders + metrics.notDeliveredOrders !== metrics.totalOrders ||
    Math.abs(metrics.averageOrderValue - expectedAverage) > 0.005
  ) {
    throw new Error("Os indicadores de pedidos não estão consistentes.")
  }

  return metrics
}

export async function getAdminProductMetrics(): Promise<AdminProductMetrics> {
  const { data } = await api.get<ProductMetricsResponse>(
    `${apiOrigin}/api/admin/metricas/produtos`,
  )

  const metrics = {
    totalProducts: requireCount(data.totalProdutos, "total de produtos"),
    activeProducts: requireCount(data.produtosAtivos, "produtos ativos"),
    inactiveProducts: requireCount(data.produtosInativos, "produtos inativos"),
    totalStock: requireCount(data.estoqueTotal, "estoque total"),
  }

  if (metrics.activeProducts + metrics.inactiveProducts !== metrics.totalProducts) {
    throw new Error("Os indicadores de produtos não estão consistentes.")
  }

  return metrics
}

export async function getAdminConsumerMetrics(): Promise<AdminConsumerMetrics> {
  const { data } = await api.get<ConsumerMetricsResponse>(
    `${apiOrigin}/api/admin/metricas/consumidores`,
  )

  return {
    totalUsers: requireCount(data.totalUsuarios, "total de usuários"),
    buyersWithOrders: requireCount(data.totalCompradores, "compradores com pedidos"),
  }
}

export async function getAdminArtisans(): Promise<AdminArtisan[]> {
  const { data } = await api.get<ArtisanMetricsResponse>(
    `${apiOrigin}/api/admin/metricas/artesaos`,
  )

  apiError(
    data.artesaos,
    Array.isArray(data.artesaos),
    "A API retornou uma lista de artesãos inválida.",
  )
  if (requireCount(data["totalArtesãos"], "total de artesãos") !== data.artesaos.length) {
    throw new Error("A contagem de artesãos não corresponde à lista recebida.")
  }

  return data.artesaos.map((artisan) => ({
    id: requireString(artisan.id, "identificador do artesão"),
    username: requireString(artisan.username, "nome do artesão"),
    municipio: requireString(artisan.municipio, "município do artesão"),
    statusCuradoria: requireString(artisan.statusCuradoria, "status de curadoria"),
  }))
}

export async function approveAdminArtisanCuradoria(id: string): Promise<AdminArtisan> {
  const { data } = await api.patch<unknown>(
    `${apiOrigin}/api/admin/artesaos/${encodeURIComponent(id)}/curadoria/aprovar`,
  )

  if (!isRecord(data)) {
    throw new Error("A API retornou uma resposta inválida ao aprovar a curadoria.")
  }

  const artisan = {
    id: requireString(data.id, "identificador do artesão"),
    username: requireString(data.username, "nome do artesão"),
    municipio: requireString(data.municipio, "município do artesão"),
    statusCuradoria: requireString(data.statusCuradoria, "status de curadoria"),
  }

  if (artisan.id !== id || artisan.statusCuradoria !== "aprovado") {
    throw new Error("Não foi possível confirmar a aprovação da curadoria. Tente novamente.")
  }

  return artisan
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const { data } = await api.get<unknown>(`${apiOrigin}/api/usuarios`)

  if (!Array.isArray(data)) {
    throw new Error("A API retornou uma lista de usuários inválida.")
  }

  return data.map((user: unknown) => {
    if (!isRecord(user)) {
      throw new Error("A API retornou um usuário inválido.")
    }

    return {
      id: requireString(user.id, "identificador do usuário"),
      username: requireString(user.username, "nome do usuário"),
      email: requireString(user.email, "e-mail do usuário"),
    }
  })
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const products: AdminProduct[] = []
  const seenIds = new Set<string>()
  let page = 1

  while (true) {
    const { data, headers } = await api.get<ProductResponse[]>(
      "/products",
      {
        params: {
          incluirInativos: true,
          limite: ADMIN_PRODUCTS_PAGE_SIZE,
          pagina: page,
        },
      },
    )

    apiError(data, Array.isArray(data), "A API retornou uma lista de produtos inválida.")

    const currentPage = data.map((product) => {
      const id = requireString(product.id, "identificador do produto")
      const nome = requireString(product.nome, "nome do produto")
      const categoria = requireString(product.categoria, "categoria do produto")
      const ativo = apiError(
        product.ativo,
        typeof product.ativo === "boolean",
        "A API retornou um status de produto inválido.",
      )
      const preco = requireNumber(product.preco, "preço do produto")
      if (preco < 0) {
        throw new Error("A API retornou um preço inválido para o produto.")
      }

      return {
        id,
        nome,
        categoria,
        ativo,
        preco,
        estoque: requireCount(product.estoque, "estoque do produto"),
      }
    })

    if (currentPage.length === 0 || currentPage.every((product) => seenIds.has(product.id))) {
      break
    }

    currentPage.forEach((product) => {
      seenIds.add(product.id)
      products.push(product)
    })

    const total = Number(headers["x-total-count"])
    if (Number.isFinite(total) && total >= 0) {
      if (products.length >= total) break
    } else if (currentPage.length < ADMIN_PRODUCTS_PAGE_SIZE) {
      break
    }

    page += 1
  }

  return products
}
