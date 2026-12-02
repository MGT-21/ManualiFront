import api from "@/services/api"

export interface AccountProfile {
  papelUsuario: "ARTESAO" | "CONSUMIDOR" | "ADMIN"
  identificadorUsuario?: string
  identificadorArtesao?: string
  nomeCompleto?: string
  enderecoEmail?: string
}

export async function getCurrentAccount(): Promise<AccountProfile> {
  const { data } = await api.get<AccountProfile>("/auth/me")

  if (!data.papelUsuario) {
    throw new Error("Não foi possível carregar os dados da conta. Tente novamente.")
  }

  return data
}
