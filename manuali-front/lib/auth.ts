export type PapelUsuario = "ARTESAO" | "CONSUMIDOR" | "ADMIN"

export type SessaoUsuario = {
  tokenAcessoJwt: string
  papelUsuario: PapelUsuario
  nomeCompleto?: string
  enderecoEmail?: string
  identificadorUsuario?: string
  identificadorArtesao?: string
}

const STORAGE_KEY = "manuali_sessao"
export const SESSION_CHANGE_EVENT = "manuali-session-change"

export function isPapelUsuario(value: unknown): value is PapelUsuario {
  return value === "ARTESAO" || value === "CONSUMIDOR" || value === "ADMIN"
}

function isSessaoUsuario(value: unknown): value is SessaoUsuario {
  if (typeof value !== "object" || value === null) return false

  const session = value as Record<string, unknown>
  return (
    typeof session.tokenAcessoJwt === "string" &&
    session.tokenAcessoJwt.length > 0 &&
    isPapelUsuario(session.papelUsuario)
  )
}

export function getHomePathForRole(role: PapelUsuario) {
  if (role === "ADMIN") return "/admin"
  if (role === "ARTESAO") return "/artesao"
  return "/"
}

export function salvarSessao(sessao: SessaoUsuario) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessao))
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}

export function obterSessao(): SessaoUsuario | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isSessaoUsuario(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function limparSessao() {
  if (typeof window === "undefined") return
  localStorage.removeItem(STORAGE_KEY)
  window.dispatchEvent(new Event(SESSION_CHANGE_EVENT))
}
