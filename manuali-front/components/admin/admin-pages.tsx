"use client"

import { useEffect, useState, type ReactNode } from "react"
import axios from "axios"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Handshake,
  LoaderCircle,
  Package,
  Search,
  ShoppingBag,
  TrendingUp,
  UsersRound,
  type LucideIcon,
} from "lucide-react"
import { AdminPageShell } from "@/components/admin/admin-page-shell"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { getPaginationItems } from "@/lib/pagination"
import {
  getAdminArtisans,
  getAdminConsumerMetrics,
  getAdminProductMetrics,
  getAdminProducts,
  getAdminSalesMetrics,
  getAdminUsers,
  approveAdminArtisanCuradoria,
  type AdminArtisan,
  type AdminConsumerMetrics,
  type AdminProduct,
  type AdminProductMetrics,
  type AdminSalesMetrics,
  type AdminUser,
} from "@/services/adminService"

type ResourceState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T }

const ADMIN_LIST_PAGE_SIZE = 10

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ erro?: string }>(error)) {
    if (error.response?.status === 401) {
      return "Sua sessão expirou. Entre novamente para acessar o painel."
    }
    return error.response?.data?.erro ?? "Não foi possível carregar os dados administrativos."
  }
  return error instanceof Error
    ? error.message
    : "Não foi possível carregar os dados administrativos."
}

function useAdminResource<T>(load: () => Promise<T>) {
  const [state, setState] = useState<ResourceState<T>>({ status: "loading" })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true

    load()
      .then((data) => {
        if (active) setState({ status: "ready", data })
      })
      .catch((error: unknown) => {
        if (active) setState({ status: "error", message: getErrorMessage(error) })
      })

    return () => {
      active = false
    }
  }, [load, retryCount])

  return {
    state,
    retry: () => {
      setState({ status: "loading" })
      setRetryCount((count) => count + 1)
    },
  }
}

function ResourceContent<T>({
  state,
  retry,
  children,
}: {
  state: ResourceState<T>
  retry: () => void
  children: (data: T) => ReactNode
}) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Carregando dados administrativos...
      </p>
    )
  }

  if (state.status === "error") {
    return (
      <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
          <div>
            <h2 className="font-semibold">Não foi possível carregar os dados</h2>
            <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
          </div>
        </div>
        <Button type="button" variant="outline" onClick={retry}>
          Tentar novamente
        </Button>
      </Card>
    )
  }

  return children(state.data)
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
  icon: LucideIcon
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

function AdminSearchField({
  label,
  value,
  onChange,
  placeholder,
  inputLabel,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  inputLabel: string
}) {
  return (
    <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      <span className="relative block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={inputLabel}
          className="h-9 pl-9"
        />
      </span>
    </label>
  )
}

function DataNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/25 p-4 text-sm">
      <CircleHelp className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <p className="leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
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

function normalizeStatus(status: string) {
  return status.trim() || "Não informado"
}

function displayStatus(status: string) {
  const value = normalizeStatus(status)
  return value.charAt(0).toLocaleUpperCase("pt-BR") + value.slice(1)
}

function StatusBadge({ status }: { status: string }) {
  const normalized = normalizeStatus(status).toLocaleLowerCase("pt-BR")
  const tone = normalized === "aprovado"
    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
    : normalized === "pendente" || normalized === "em análise"
      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
      : "bg-secondary text-secondary-foreground"

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>
      {displayStatus(status)}
    </span>
  )
}

export function AdminSalesPage() {
  const resource = useAdminResource(getAdminSalesMetrics)

  return (
    <AdminPageShell
      title="Indicadores de vendas"
      description="Resumo dos valores e da situação de entrega dos pedidos."
    >
      <ResourceContent state={resource.state} retry={resource.retry}>
        {(metrics: AdminSalesMetrics) => (
          <>
            <section
              aria-label="Indicadores de vendas"
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              <MetricCard
                label="Valor total dos pedidos"
                value={formatCurrency(metrics.totalSales)}
                detail="Soma dos valores dos pedidos registrados"
                icon={TrendingUp}
              />
              <MetricCard
                label="Pedidos entregues"
                value={formatNumber(metrics.completedOrders)}
                detail="Pedidos marcados como entregues"
                icon={ShoppingBag}
              />
              <MetricCard
                label="Valor médio por pedido"
                value={formatCurrency(metrics.averageOrderValue)}
                detail="Média do valor dos pedidos registrados"
                icon={Package}
              />
              <MetricCard
                label="Sem entrega confirmada"
                value={formatNumber(metrics.notDeliveredOrders)}
                detail={`De ${formatNumber(metrics.totalOrders)} pedidos registrados`}
                icon={UsersRound}
              />
            </section>

            <Card className="gap-4 p-4 shadow-sm sm:p-5">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  Evolução das vendas
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Acompanhe os resultados ao longo do tempo
                </p>
              </div>
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-lg border bg-muted/15 px-6 py-8 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <TrendingUp className="size-5" aria-hidden />
                </span>
                <p className="text-sm font-medium">
                  A evolução por período estará disponível em breve
                </p>
                <p className="max-w-lg text-xs leading-relaxed text-muted-foreground">
                  Enquanto isso, os indicadores acima mostram os valores atuais dos pedidos.
                </p>
              </div>
            </Card>

            <DataNotice>
              Os valores incluem todos os pedidos cadastrados. Pedidos sem entrega
              confirmada podem estar em andamento ou cancelados.
            </DataNotice>
          </>
        )}
      </ResourceContent>
    </AdminPageShell>
  )
}

async function loadAdminProductPage(): Promise<{
  metrics: AdminProductMetrics
  products: AdminProduct[]
}> {
  const [metrics, products] = await Promise.all([
    getAdminProductMetrics(),
    getAdminProducts(),
  ])
  return { metrics, products }
}

export function AdminProductsPage() {
  const resource = useAdminResource(loadAdminProductPage)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"todos" | "ativos" | "inativos">("todos")
  const [page, setPage] = useState(1)

  return (
    <AdminPageShell
      title="Indicadores de produtos"
      description="Visão do catálogo, disponibilidade e estoque cadastrados."
    >
      <ResourceContent state={resource.state} retry={resource.retry}>
        {({ metrics, products }: { metrics: AdminProductMetrics; products: AdminProduct[] }) => {
          const query = search.trim().toLocaleLowerCase("pt-BR")
          const filteredProducts = products.filter((product) => {
            const matchesSearch = `${product.nome} ${product.categoria}`
              .toLocaleLowerCase("pt-BR")
              .includes(query)
            const matchesStatus = statusFilter === "todos"
              || (statusFilter === "ativos" && product.ativo)
              || (statusFilter === "inativos" && !product.ativo)
            return matchesSearch && matchesStatus
          })
          const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ADMIN_LIST_PAGE_SIZE))
          const currentPage = Math.min(page, totalPages)
          const visibleProducts = filteredProducts.slice(
            (currentPage - 1) * ADMIN_LIST_PAGE_SIZE,
            currentPage * ADMIN_LIST_PAGE_SIZE,
          )

          return (
            <>
              <section
                aria-label="Indicadores de produtos"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                <MetricCard
                  label="Total de produtos"
                  value={formatNumber(metrics.totalProducts)}
                  detail="Produtos cadastrados na plataforma"
                  icon={Package}
                />
                <MetricCard
                  label="Produtos ativos"
                  value={formatNumber(metrics.activeProducts)}
                  detail="Com status ativo na API"
                  icon={TrendingUp}
                />
                <MetricCard
                  label="Produtos inativos"
                  value={formatNumber(metrics.inactiveProducts)}
                  detail="Com status inativo na API"
                  icon={ShoppingBag}
                />
                <MetricCard
                  label="Estoque total"
                  value={formatNumber(metrics.totalStock)}
                  detail="Soma do estoque cadastrado pela API"
                  icon={UsersRound}
                />
              </section>

              <Card className="gap-4 p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold tracking-tight">
                      Produtos cadastrados
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatNumber(filteredProducts.length)} de {formatNumber(products.length)} produtos
                    </p>
                  </div>
                  <div className="grid w-full gap-3 sm:max-w-xl sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <AdminSearchField
                      label="Buscar"
                      value={search}
                      onChange={(value) => {
                        setSearch(value)
                        setPage(1)
                      }}
                      placeholder="Buscar por produto ou categoria"
                      inputLabel="Buscar produtos"
                    />
                    <label className="grid gap-1 text-xs font-medium text-muted-foreground">
                      Status
                      <select
                        value={statusFilter}
                        onChange={(event) => {
                          const value = event.target.value
                          if (value === "todos" || value === "ativos" || value === "inativos") {
                            setStatusFilter(value)
                          }
                          setPage(1)
                        }}
                        className="h-9 rounded-md border border-input bg-background px-2.5 text-sm font-normal text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        <option value="todos">Todos</option>
                        <option value="ativos">Ativos</option>
                        <option value="inativos">Inativos</option>
                      </select>
                    </label>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produto</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Preço</TableHead>
                      <TableHead>Estoque</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleProducts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                          Nenhum produto corresponde aos filtros.
                        </TableCell>
                      </TableRow>
                    ) : visibleProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.nome}</TableCell>
                          <TableCell>{product.categoria || "Sem categoria"}</TableCell>
                          <TableCell>{formatCurrency(product.preco)}</TableCell>
                          <TableCell>{formatNumber(product.estoque)}</TableCell>
                          <TableCell>
                            <StatusBadge status={product.ativo ? "Ativo" : "Inativo"} />
                          </TableCell>
                        </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {totalPages > 1 && (
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          text="Anterior"
                          aria-disabled={currentPage <= 1}
                          className={currentPage <= 1 ? "pointer-events-none opacity-50" : undefined}
                          onClick={() => setPage((value) => Math.max(1, value - 1))}
                        />
                      </PaginationItem>
                      {getPaginationItems(currentPage, totalPages).map((item, index) => (
                        <PaginationItem key={`${item}-${index}`}>
                          {item === "ellipsis" ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              isActive={item === currentPage}
                              onClick={() => setPage(item)}
                            >
                              {item}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}
                      <PaginationItem>
                        <PaginationNext
                          text="Próxima"
                          aria-disabled={currentPage >= totalPages}
                          className={currentPage >= totalPages ? "pointer-events-none opacity-50" : undefined}
                          onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </Card>

              <DataNotice>
                Esta tela reúne o catálogo e o estoque cadastrados. O ranking de vendas
                por produto e a taxa de conversão poderão ser incluídos em uma próxima atualização.
              </DataNotice>
            </>
          )
        }}
      </ResourceContent>
    </AdminPageShell>
  )
}

async function loadAdminReports(): Promise<{
  consumers: AdminConsumerMetrics
  artisans: AdminArtisan[]
}> {
  const [consumers, artisans] = await Promise.all([
    getAdminConsumerMetrics(),
    getAdminArtisans(),
  ])
  return { consumers, artisans }
}

export function AdminReportsPage() {
  const resource = useAdminResource(loadAdminReports)

  return (
    <AdminPageShell
      title="Indicadores de consumidores e artesãos"
      description="Contagens atuais de contas, compradores e perfis de artesãos."
    >
      <ResourceContent state={resource.state} retry={resource.retry}>
        {({ consumers, artisans }: { consumers: AdminConsumerMetrics; artisans: AdminArtisan[] }) => {
          const artisanStatuses = artisans.reduce<Record<string, number>>((counts, artisan) => {
            const status = normalizeStatus(artisan.statusCuradoria)
            counts[status] = (counts[status] ?? 0) + 1
            return counts
          }, {})

          return (
            <>
              <section
                aria-label="Indicadores de consumidores e artesãos"
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
              >
                <MetricCard
                  label="Usuários cadastrados"
                  value={formatNumber(consumers.totalUsers)}
                  detail="Contas de compradores cadastradas"
                  icon={UsersRound}
                />
                <MetricCard
                  label="Compradores com pedidos"
                  value={formatNumber(consumers.buyersWithOrders)}
                  detail="Compradores que já fizeram um pedido"
                  icon={ShoppingBag}
                />
                <MetricCard
                  label="Artesãos cadastrados"
                  value={formatNumber(artisans.length)}
                  detail="Perfis de artesãos na plataforma"
                  icon={Handshake}
                />
              </section>

              <Card className="gap-4 p-4 shadow-sm sm:p-5">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Status de curadoria dos artesãos
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Veja como estão distribuídos os perfis cadastrados.
                  </p>
                </div>
                {Object.keys(artisanStatuses).length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhum perfil de artesão foi retornado.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(artisanStatuses).map(([status, count]) => (
                      <div
                        key={status}
                        className="flex items-center justify-between gap-3 rounded-lg border p-4"
                      >
                        <StatusBadge status={status} />
                        <span className="font-display text-xl font-semibold">
                          {formatNumber(count)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <DataNotice>
                Os números mostram o panorama atual. Perfis pendentes podem ser aprovados
                na listagem de artesãos; outras ações de curadoria ainda não estão disponíveis.
              </DataNotice>
            </>
          )
        }}
      </ResourceContent>
    </AdminPageShell>
  )
}

export function AdminArtisansPage() {
  const resource = useAdminResource(getAdminArtisans)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [page, setPage] = useState(1)
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  async function approveCuradoria(artisan: AdminArtisan) {
    if (approvingId) return

    setApprovingId(artisan.id)
    setFeedback(null)
    try {
      await approveAdminArtisanCuradoria(artisan.id)
      setFeedback({
        type: "success",
        message: `Curadoria de ${artisan.username} aprovada.`,
      })
      resource.retry()
    } catch (error) {
      setFeedback({ type: "error", message: getErrorMessage(error) })
    } finally {
      setApprovingId(null)
    }
  }

  return (
    <AdminPageShell
      title="Artesãos"
      description="Consulta de perfis públicos e situação de curadoria."
    >
      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-lg border p-3 text-sm ${
            feedback.type === "error"
              ? "border-destructive/40 text-destructive"
              : "border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
          }`}
        >
          {feedback.message}
        </p>
      )}
      <ResourceContent state={resource.state} retry={resource.retry}>
        {(artisans: AdminArtisan[]) => {
          const statuses = [
            ...new Set(artisans.map((artisan) => normalizeStatus(artisan.statusCuradoria))),
          ]
          const query = search.trim().toLocaleLowerCase("pt-BR")
          const filteredArtisans = artisans.filter((artisan) => {
            const matchesSearch = `${artisan.username} ${artisan.municipio} ${artisan.id}`
              .toLocaleLowerCase("pt-BR")
              .includes(query)
            const matchesStatus = statusFilter === "todos"
              || normalizeStatus(artisan.statusCuradoria) === statusFilter
            return matchesSearch && matchesStatus
          })
          const totalPages = Math.max(1, Math.ceil(filteredArtisans.length / ADMIN_LIST_PAGE_SIZE))
          const currentPage = Math.min(page, totalPages)
          const visibleArtisans = filteredArtisans.slice(
            (currentPage - 1) * ADMIN_LIST_PAGE_SIZE,
            currentPage * ADMIN_LIST_PAGE_SIZE,
          )

          return (
            <>
            <MetricCard
              label="Artesãos cadastrados"
              value={formatNumber(artisans.length)}
              detail="Perfis retornados pela API"
              icon={Handshake}
            />
            <Card className="gap-4 p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">
                    Perfis de artesãos
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatNumber(filteredArtisans.length)} de {formatNumber(artisans.length)} perfis
                  </p>
                </div>
                <div className="grid w-full gap-3 sm:max-w-xl sm:grid-cols-[minmax(0,1fr)_10rem]">
                  <AdminSearchField
                    label="Buscar"
                    value={search}
                    onChange={(value) => {
                      setSearch(value)
                      setPage(1)
                    }}
                    placeholder="Buscar nome, município ou ID"
                    inputLabel="Buscar artesãos"
                  />
                  <label className="grid gap-1 text-xs font-medium text-muted-foreground">
                    Curadoria
                    <select
                      value={statusFilter}
                      onChange={(event) => {
                        setStatusFilter(event.target.value)
                        setPage(1)
                      }}
                      className="h-9 rounded-md border border-input bg-background px-2.5 text-sm font-normal text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <option value="todos">Todos os status</option>
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {displayStatus(status)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Município</TableHead>
                    <TableHead>Status de curadoria</TableHead>
                    <TableHead>Identificador</TableHead>
                    <TableHead>Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleArtisans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        Nenhum artesão corresponde aos filtros.
                      </TableCell>
                    </TableRow>
                  ) : visibleArtisans.map((artisan) => (
                    <TableRow key={artisan.id}>
                      <TableCell className="font-medium">{artisan.username}</TableCell>
                      <TableCell>{artisan.municipio || "Não informado"}</TableCell>
                      <TableCell>
                        <StatusBadge status={artisan.statusCuradoria} />
                      </TableCell>
                      <TableCell className="max-w-40 truncate font-mono text-xs">
                        {artisan.id}
                      </TableCell>
                      <TableCell>
                        {normalizeStatus(artisan.statusCuradoria).toLocaleLowerCase("pt-BR") === "pendente" ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={approvingId !== null}
                            onClick={() => void approveCuradoria(artisan)}
                          >
                            {approvingId === artisan.id ? (
                              <LoaderCircle className="size-4 animate-spin" aria-hidden />
                            ) : (
                              <Check className="size-4" aria-hidden />
                            )}
                            {approvingId === artisan.id ? "Aprovando..." : "Aprovar"}
                          </Button>
                        ) : (
                          <span className="text-sm text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {totalPages > 1 && (
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        text="Anterior"
                        aria-disabled={currentPage <= 1}
                        className={currentPage <= 1 ? "pointer-events-none opacity-50" : undefined}
                        onClick={() => setPage((value) => Math.max(1, value - 1))}
                      />
                    </PaginationItem>
                    {getPaginationItems(currentPage, totalPages).map((item, index) => (
                      <PaginationItem key={`${item}-${index}`}>
                        {item === "ellipsis" ? (
                          <PaginationEllipsis />
                        ) : (
                          <PaginationLink
                            isActive={item === currentPage}
                            onClick={() => setPage(item)}
                          >
                            {item}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        text="Próxima"
                        aria-disabled={currentPage >= totalPages}
                        className={currentPage >= totalPages ? "pointer-events-none opacity-50" : undefined}
                        onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              )}
            </Card>
            <DataNotice>
              Perfis pendentes podem ser aprovados por aqui. Outras ações de curadoria
              ainda não estão disponíveis.
            </DataNotice>
          </>
          )
        }}
      </ResourceContent>
    </AdminPageShell>
  )
}

type DirectoryFilter = "todos" | "artesao" | "consumidor"

type DirectoryRow = {
  id: string
  username: string
  email: string
  role: Exclude<DirectoryFilter, "todos">
  status: string
}

async function loadAdminDirectory(): Promise<DirectoryRow[]> {
  const [users, artisans] = await Promise.all([getAdminUsers(), getAdminArtisans()])

  return [
    ...users.map((user: AdminUser) => ({
      ...user,
      role: "consumidor" as const,
      status: "Cadastrado",
    })),
    ...artisans.map((artisan: AdminArtisan) => ({
      id: artisan.id,
      username: artisan.username,
      email: "",
      role: "artesao" as const,
      status: normalizeStatus(artisan.statusCuradoria),
    })),
  ]
}

const DIRECTORY_PAGE_SIZE = 10
export function AdminUsersPage() {
  const resource = useAdminResource(loadAdminDirectory)
  const [roleFilter, setRoleFilter] = useState<DirectoryFilter>("todos")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)

  return (
    <AdminPageShell
      title="Usuários"
      description="Consulta de consumidores e artesãos cadastrados."
    >
      <ResourceContent state={resource.state} retry={resource.retry}>
        {(directory: DirectoryRow[]) => {
          const statuses = [...new Set(directory.map((row) => row.status))]
          const query = search.trim().toLocaleLowerCase("pt-BR")
          const matchingRows = directory.filter((row) => {
            const matchesRole = roleFilter === "todos" || row.role === roleFilter
            const matchesStatus = statusFilter === "todos" || row.status === statusFilter
            const matchesSearch = `${row.username} ${row.email} ${row.id}`
              .toLocaleLowerCase("pt-BR")
              .includes(query)
            return matchesRole && matchesStatus && matchesSearch
          })
          const pageCount = Math.max(1, Math.ceil(matchingRows.length / DIRECTORY_PAGE_SIZE))
          const currentPage = Math.min(page, pageCount)
          const visibleRows = matchingRows.slice(
            (currentPage - 1) * DIRECTORY_PAGE_SIZE,
            currentPage * DIRECTORY_PAGE_SIZE,
          )

          return (
            <>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
                {([
                  ["todos", "Todos"],
                  ["artesao", "Artesãos"],
                  ["consumidor", "Consumidores"],
                ] as const).map(([value, label]) => (
                  <Button
                    key={value}
                    type="button"
                    size="sm"
                    variant={roleFilter === value ? "default" : "outline"}
                    onClick={() => {
                      setRoleFilter(value)
                      setPage(1)
                    }}
                  >
                    {label}
                  </Button>
                ))}
              </div>

              <Card className="gap-4 p-4 shadow-sm sm:p-5">
                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_13rem]">
                  <AdminSearchField
                    label="Buscar"
                    value={search}
                    onChange={(value) => {
                      setSearch(value)
                      setPage(1)
                    }}
                    placeholder="Buscar por nome, e-mail ou ID"
                    inputLabel="Buscar por nome, e-mail ou identificador"
                  />
                  <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">
                    Status
                    <select
                      value={statusFilter}
                      onChange={(event) => {
                        setStatusFilter(event.target.value)
                        setPage(1)
                      }}
                      className="h-9 rounded-md border border-input bg-background px-2.5 text-sm font-normal text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <option value="todos">Todos os status</option>
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {displayStatus(status)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                          Nenhum usuário corresponde aos filtros.
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleRows.map((row) => (
                        <TableRow key={`${row.role}-${row.id}`}>
                          <TableCell className="font-medium">{row.username}</TableCell>
                          <TableCell>
                            {row.email || (
                              <span className="text-muted-foreground">
                                Não disponibilizado pela API
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            {row.role === "artesao" ? "Artesão" : "Consumidor"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={row.status} />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(matchingRows.length)} registros
                    {matchingRows.length > 0
                      ? ` · Página ${currentPage} de ${pageCount}`
                      : ""}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Página anterior"
                      disabled={currentPage <= 1}
                      onClick={() => setPage((value) => Math.max(1, value - 1))}
                    >
                      <ArrowLeft className="size-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      aria-label="Próxima página"
                      disabled={currentPage >= pageCount}
                      onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                    >
                      <ArrowRight className="size-4" aria-hidden />
                    </Button>
                  </div>
                </div>
              </Card>

              <DataNotice>
                Por enquanto, esta área está focada na consulta dos usuários cadastrados
                e no acompanhamento da curadoria dos artesãos. Ações de bloqueio ainda
                não estão disponíveis neste momento.
              </DataNotice>
            </>
          )
        }}
      </ResourceContent>
    </AdminPageShell>
  )
}
