"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Minus, Plus } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { getProductById } from "@/services/productsService"
import type { ProductApiData } from "@/types/product"
import { useCart } from "@/components/cart/cart-context"
import { ProductCard } from "./product-card"
import { ProductImage } from "./product-image"
import { ProductRating } from "./product-rating"
import {
  getArtisanDisplayName,
  getPublicArtisanProfile,
  type PublicArtisanProfile,
} from "@/services/artisanStorefrontService"

const brl = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

// TODO: trocar pelos dados da API quando houver o service de relacionados
const PRODUTOS_RELACIONADOS = [
  {
    id: "relacionado-1",
    nome: "Vaso de cerâmica",
    descricao: "Modelado e pintado à mão",
    preco: 129.9,
    fotos: [],
  },
  {
    id: "relacionado-2",
    nome: "Cesto de palha",
    descricao: "Trançado com fibras naturais",
    preco: 89.9,
    fotos: [],
  },
  {
    id: "relacionado-3",
    nome: "Tábua de madeira",
    descricao: "Acabamento artesanal",
    preco: 74.5,
    fotos: [],
  },
  {
    id: "relacionado-4",
    nome: "Manta de tear",
    descricao: "Tecida em tear manual",
    preco: 189,
    fotos: [],
  },
]

// Único lugar que depende dos nomes dos campos da API.
// Confira estoque, categoria, historia e artesaoId no seu ProductApiData.
function toProductView(data: ProductApiData) {
  return {
    id: data.id,
    nome: data.nome,
    preco: data.preco,
    descricao: data.descricao,
    fotos: data.fotos ?? [],
    estoque: data.estoque,
    categoria: data.categoria,
    historia: data.historia,
    artesaoId: data.artesaoId,
    avaliacao: data.avaliacao,
  }
}

type RequestResult = {
  id: string
  product: ReturnType<typeof toProductView> | null
}

type ArtisanProfileResult =
  | { id: string; status: "loading" | "error" }
  | { id: string; status: "ready"; profile: PublicArtisanProfile }

export default function ProductPage({ id }: { id: string }) {
  const { addItem } = useCart()
  const [result, setResult] = useState<RequestResult | null>(null)
  const [artisanProfile, setArtisanProfile] =
    useState<ArtisanProfileResult | null>(null)
  const [selected, setSelected] = useState(0)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    let active = true

    getProductById(id)
      .then((data) => {
        if (!active) return
        setResult({ id, product: toProductView(data) })
        setSelected(0)
        setQuantity(1)
      })
      .catch((requestError: unknown) => {
        if (!active) return
        console.error("Erro ao buscar produto:", requestError)
        setResult({ id, product: null })
      })

    // Ignora respostas antigas quando o id muda ou o componente é desmontado
    return () => {
      active = false
    }
  }, [id])

  const currentProduct = result?.id === id ? result.product : null
  const artisanId = currentProduct?.artesaoId

  useEffect(() => {
    if (!artisanId) return
    let active = true

    getPublicArtisanProfile(artisanId)
      .then((profile) => {
        if (active) setArtisanProfile({ id: artisanId, status: "ready", profile })
      })
      .catch((requestError: unknown) => {
        console.error("Erro ao buscar perfil do artesão:", requestError)
        if (active) setArtisanProfile({ id: artisanId, status: "error" })
      })

    return () => {
      active = false
    }
  }, [artisanId])

  if (result?.id !== id) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8">
        <p role="status">Carregando produto...</p>
      </main>
    )
  }

  const { product } = result

  if (!product) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8">
        <p role="alert">
          Não foi possível carregar este produto. Verifique se ele existe e tente
          novamente.
        </p>
      </main>
    )
  }

  const selectedImage = product.fotos[selected]
  const inStock = product.estoque > 0
  const currentArtisanProfile =
    artisanProfile?.id === product.artesaoId ? artisanProfile : null

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-6 md:space-y-10 md:px-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Início</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/acervo">{product.categoria}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.nome}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="grid gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-8">
        <div className="flex flex-col gap-3 md:flex-row-reverse md:items-start">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted md:flex-1">
            <ProductImage
              key={selectedImage}
              src={selectedImage}
              alt={product.nome}
              className="size-full object-cover"
            />
          </div>

          {product.fotos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-1 md:w-20 md:flex-col md:overflow-visible">
              {product.fotos.map((foto, index) => (
                <button
                  key={`${foto}-${index}`}
                  type="button"
                  onClick={() => setSelected(index)}
                  aria-label={`Ver foto ${index + 1}`}
                  aria-current={selected === index}
                  className="aspect-square w-16 shrink-0 overflow-hidden rounded-md border bg-muted aria-[current=true]:ring-2 aria-[current=true]:ring-ring md:w-full"
                >
                  <ProductImage
                    src={foto}
                    alt=""
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{product.categoria}</p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              {product.nome}
            </h1>
            <ProductRating avaliacao={product.avaliacao} />
          </div>

          <p className="text-3xl font-semibold text-primary">
            {brl(product.preco)}
          </p>

          <p className="text-sm text-muted-foreground">
            {!inStock
              ? "Produto indisponível"
              : product.estoque === 1
                ? "Em estoque • 1 unidade disponível"
                : `Em estoque • ${product.estoque} unidades disponíveis`}
          </p>

          <p className="text-sm leading-relaxed text-muted-foreground">
            {product.descricao}
          </p>

          {inStock && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Quantidade</p>
              <div className="inline-flex items-center gap-1 rounded-md border">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Diminuir quantidade"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((current) => current - 1)}
                >
                  <Minus />
                </Button>
                <span
                  aria-live="polite"
                  className="w-8 text-center text-sm tabular-nums"
                >
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Aumentar quantidade"
                  disabled={quantity >= product.estoque}
                  onClick={() => setQuantity((current) => current + 1)}
                >
                  <Plus />
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-2">
            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={!inStock}
              onClick={() =>
                addItem(
                  { id: product.id, name: product.nome, price: product.preco },
                  quantity,
                )
              }
            >
              Adicionar ao carrinho
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              className="w-full"
              disabled={!inStock}
            >
              Comprar agora
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>A história da peça</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.historia || "Não há uma história cadastrada para esta peça."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sobre o artesão</CardTitle>
          </CardHeader>
          <CardContent>
            {currentArtisanProfile?.status === "ready" ? (
              <>
                <p className="text-sm font-medium">
                  {getArtisanDisplayName(currentArtisanProfile.profile)}
                </p>
                {currentArtisanProfile.profile.municipio && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {currentArtisanProfile.profile.municipio}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {currentArtisanProfile.profile.bio ||
                    "Este artesão ainda não cadastrou uma apresentação."}
                </p>
                {currentArtisanProfile.profile.tecnica && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Técnica:</span>{" "}
                    {currentArtisanProfile.profile.tecnica}
                  </p>
                )}
                {currentArtisanProfile.profile.experiencia && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Experiência:</span>{" "}
                    {currentArtisanProfile.profile.experiencia}
                  </p>
                )}
              </>
            ) : currentArtisanProfile?.status === "error" ? (
              <p role="status" className="text-sm text-muted-foreground">
                Não foi possível carregar as informações do artesão.
              </p>
            ) : (
              <p role="status" className="text-sm text-muted-foreground">
                Carregando informações do artesão...
              </p>
            )}
          </CardContent>
          <CardFooter>
            {product.artesaoId ? (
              <Button
                variant="link"
                nativeButton={false}
                render={
                  <Link href={`/lojas/${encodeURIComponent(product.artesaoId)}`} />
                }
                className="h-auto p-0"
              >
                Ver mais produtos
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                Loja do artesão indisponível.
              </p>
            )}
          </CardFooter>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Você também pode gostar</h2>
        <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 ">
          {PRODUTOS_RELACIONADOS.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              nome={product.nome}
              descricao={product.descricao}
              preco={product.preco}
              fotos={product.fotos}
            />
          ))}
        </div>
      </section>
    </main>
  )
}