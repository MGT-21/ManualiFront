import api from "@/services/api"
import { searchProducts } from "@/services/productsService"
import type { ProductApiData } from "@/types/product"

export interface PublicArtisanProfile {
  id: string
  username: string
  bio: string
  experiencia: string
  tecnica: string
  municipio: string
}

export function getArtisanDisplayName(profile: PublicArtisanProfile) {
  const username = profile.username.trim()
  if (username && !username.toLocaleLowerCase("pt-BR").startsWith("artesao-")) {
    return username
  }
  return `Artesão #${profile.id.slice(0, 8)}`
}

export interface ArtisanStorefront {
  artisanId: string
  products: ProductApiData[]
}

const artisansApiUrl = `${new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1",
).origin}/api/artesaos`

export async function getPublicArtisanProfile(
  artisanId: string,
): Promise<PublicArtisanProfile> {
  const { data } = await api.get<Partial<PublicArtisanProfile>>(
    `${artisansApiUrl}/${encodeURIComponent(artisanId)}`,
  )

  if (!data.id) {
    throw new Error("A API retornou um perfil de artesão inválido.")
  }

  return {
    id: data.id,
    username: data.username ?? "",
    bio: data.bio ?? "",
    experiencia: data.experiencia ?? "",
    tecnica: data.tecnica ?? "",
    municipio: data.municipio ?? "",
  }
}

export async function getPublicArtisanStores(): Promise<ArtisanStorefront[]> {
  const products = await searchProducts({ ativo: true })
  const stores = new Map<string, ProductApiData[]>()

  for (const product of products) {
    if (!product.artesaoId) continue
    const artisanProducts = stores.get(product.artesaoId) ?? []
    artisanProducts.push(product)
    stores.set(product.artesaoId, artisanProducts)
  }

  return [...stores.entries()]
    .map(([artisanId, artisanProducts]) => ({ artisanId, products: artisanProducts }))
    .sort((a, b) => a.artisanId.localeCompare(b.artisanId, "pt-BR"))
}

export async function getPublicArtisanStore(
  artisanId: string,
): Promise<ArtisanStorefront | null> {
  const stores = await getPublicArtisanStores()
  return stores.find((store) => store.artisanId === artisanId) ?? null
}
