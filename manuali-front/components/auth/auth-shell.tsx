import Image from "next/image"
import Link from "next/link"
import { Logo } from "@/components/shared/logo"

interface AuthShellProps {
  headline: string
  description: string
  children: React.ReactNode
}

/**
 * Layout split-screen das páginas de autenticação.
 * Desktop: painel de imagem à esquerda + formulário à direita.
 * Mobile: só o formulário, com a logo no topo.
 */
export function AuthShell({ headline, description, children }: AuthShellProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <Image
          src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1600&q=80"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/50" aria-hidden />
        <Link href="/" className="relative z-10 flex">
          <Logo className="text-white" />
        </Link>
        <div className="relative z-10 max-w-md space-y-3">
          <h2 className="text-4xl font-bold tracking-tight">{headline}</h2>
          <p className="text-white/80">{description}</p>
        </div>
        <p className="relative z-10 text-xs text-white/60">
          © 2026 Manuali Pernambuco. Feito com amor em Recife e Caruaru.
        </p>
      </aside>

      <main className="flex flex-col gap-6 p-6 lg:p-10">
        <Link href="/" className="flex lg:hidden">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  )
}
