import api from "./api";
import type { ProductApiData, ProductSearchParams } from "@/types/product";
import { mockProducts } from "@/lib/mock-data";

type ProductApiResponse = Partial<ProductApiData> & {
  identificadorProduto?: string;
  tituloProduto?: string;
  precoEmCentavos?: number;
  estoqueDisponivel?: number;
  nomeCategoria?: string;
  urlImagem?: string;
  urlImagensGaleria?: string[];
  descricaoCompleta?: string;
  estatutoAtivo?: boolean;
  statusPublicacao?: string;
  historiaPeca?: string;
  identificadorArtesao?: string;
  mediaAvaliacoes?: number;
  totalAvaliacoes?: number;
};

export interface ProductCategoryOption {
  identificadorCategoria: string;
  nomeCategoria: string;
}

export interface ProductWriteData {
  nome: string;
  descricao: string;
  preco: number;
  estoque: number;
  ativo: boolean;
  categoria: string;
  fotos: string[];
  historia: string;
  artesaoId: string;
}

const productsApiUrl = `${new URL(
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api/v1",
).origin}/api/products`;

function isNetworkError(error: unknown) {
  if (typeof error !== "object" || error === null) return false;
  const candidate = error as { code?: string; isAxiosError?: boolean; response?: unknown };
  return candidate.isAxiosError === true
    && (candidate.code === "ERR_NETWORK" || candidate.response === undefined);
}

function normalizeProduct(product: ProductApiResponse): ProductApiData {
  const id = product.id ?? product.identificadorProduto;
  const nome = product.nome ?? product.tituloProduto;
  const preco = product.preco ?? (product.precoEmCentavos === undefined
    ? undefined
    : product.precoEmCentavos / 100);

  if (!id || !nome || preco === undefined || !Number.isFinite(preco)) {
    throw new Error("A API retornou um produto inválido.");
  }

  const mediaAvaliacoes = product.mediaAvaliacoes ?? product.avaliacao?.media;
  const totalAvaliacoes = product.totalAvaliacoes ?? product.avaliacao?.total;

  return {
    id,
    nome,
    preco,
    estoque: product.estoque ?? product.estoqueDisponivel ?? 0,
    ativo: product.ativo ?? product.estatutoAtivo ?? product.statusPublicacao !== "pausado",
    categoria: product.categoria ?? product.nomeCategoria ?? "",
    fotos: product.fotos ?? product.urlImagensGaleria ?? (product.urlImagem ? [product.urlImagem] : []),
    descricao: product.descricao ?? product.descricaoCompleta ?? "",
    historia: product.historia ?? product.historiaPeca ?? "",
    artesaoId: product.artesaoId ?? product.identificadorArtesao ?? "",
    avaliacao:
      mediaAvaliacoes !== undefined || totalAvaliacoes !== undefined
        ? {
            media: Number.isFinite(mediaAvaliacoes) ? mediaAvaliacoes ?? 0 : 0,
            total: Number.isFinite(totalAvaliacoes) ? totalAvaliacoes ?? 0 : 0,
          }
        : undefined,
  };
}

export async function getAllProducts(limite?: number): Promise<ProductApiData[]> {
  try {
    const { data } = await api.get<{ data: ProductApiResponse[] } | ProductApiResponse[]>(
      "/products",
      { params: { incluirInativos: false, limite: limite ?? 20 } },
    );
    const produtos = Array.isArray(data) ? data : data.data;
    const normalizados = produtos.map(normalizeProduct);
    return limite === undefined ? normalizados : normalizados.slice(0, limite);
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return limite === undefined ? mockProducts : mockProducts.slice(0, limite);
  }
}

export async function getProductsByArtisan(artesaoId: string): Promise<ProductApiData[]> {
  const { data } = await api.get<ProductApiResponse[] | { data: ProductApiResponse[] }>(
    "/products",
    { params: { artesaoId, incluirInativos: true } },
  );
  const produtos = Array.isArray(data) ? data : data.data;
  return produtos.map(normalizeProduct);
}

export async function getProductCategories(): Promise<ProductCategoryOption[]> {
  const { data } = await api.get<ProductCategoryOption[]>("/categorias");
  return data;
}

export async function createArtisanProduct(
  product: ProductWriteData,
): Promise<ProductApiData> {
  const { data } = await api.post<ProductApiResponse>(productsApiUrl, product);
  return normalizeProduct(data);
}

export async function updateArtisanProduct(
  id: string,
  product: ProductWriteData,
): Promise<ProductApiData> {
  const { data } = await api.put<ProductApiResponse>(
    `${productsApiUrl}/${encodeURIComponent(id)}`,
    product,
  );
  return normalizeProduct(data);
}

export async function getProductById(id: string): Promise<ProductApiData> {
  try {
    const { data } = await api.get<ProductApiResponse | { data: ProductApiResponse }>(
      `/products/${encodeURIComponent(id)}`,
    );
    return normalizeProduct("data" in data ? data.data : data);
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const product = mockProducts.find((item) => item.id === id);
    if (!product) throw new Error("Produto não encontrado");
    return product;
  }
}

export async function searchProducts(
  params: ProductSearchParams = {},
  signal?: AbortSignal,
): Promise<ProductApiData[]> {
  const nome = params.nome?.trim();
  const categoria = params.categoria?.trim();

  try {
    const { data } = await api.get<ProductApiResponse[] | { data: ProductApiResponse[] }>(
      "/products",
      {
        signal,
        params: {
          busca: nome || undefined,
          categoria: categoria || undefined,
          incluirInativos: params.ativo === false,
        },
      },
    );

    // aceita tanto [ ... ] quanto { data: [ ... ] }
    const produtos = Array.isArray(data) ? data : (data?.data ?? []);
    const normalizados = produtos.map(normalizeProduct);
    return params.ativo === undefined
      ? normalizados
      : normalizados.filter((produto) => produto.ativo === params.ativo);
  } catch (error) {
    if (!isNetworkError(error)) throw error;

    const nomeBusca = nome?.toLocaleLowerCase("pt-BR");
    const categoriaBusca = categoria?.toLocaleLowerCase("pt-BR");
    return mockProducts.filter((produto) => {
      if (params.ativo !== undefined && produto.ativo !== params.ativo) return false;
      if (nomeBusca && !produto.nome.toLocaleLowerCase("pt-BR").includes(nomeBusca)) return false;
      if (categoriaBusca && !produto.categoria.toLocaleLowerCase("pt-BR").includes(categoriaBusca)) return false;
      return true;
    });
  }
}