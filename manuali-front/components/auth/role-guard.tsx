"use client"

import { useEffect, useState, type ReactNode } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"
import { CircleAlert } from "lucide-react"
import {
  getHomePathForRole,
  isPapelUsuario,
  limparSessao,
  obterSessao,
  type PapelUsuario,
} from "@/lib/auth"
import api from "@/services/api"
import { Button } from "@/components/ui/button"

type GuardState = "checking" | "allowed" | "error"

export function RoleGuard({
  role,
  children,
}: {
  role: PapelUsuario
  children: ReactNode
}) {
  const router = useRouter()
  const [state, setState] = useState<GuardState>("checking")
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let active = true
    const session = obterSessao()

    if (!session) {
      router.replace("/login")
      return () => {
        active = false
      }
    }

    api
      .get<{ papelUsuario?: unknown }>("/auth/me")
      .then(({ data }) => {
        if (!active) return
        if (!isPapelUsuario(data.papelUsuario)) {
          setState("error")
          return
        }
        if (data.papelUsuario !== role) {
          router.replace(getHomePathForRole(data.papelUsuario))
          return
        }
        setState("allowed")
      })
      .catch((error: unknown) => {
        if (!active) return
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          limparSessao()
          router.replace("/login")
          return
        }
        setState("error")
      })

    return () => {
      active = false
    }
  }, [retryCount, role, router])

  if (state === "allowed") return children

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      {state === "checking" ? (
        <p role="status" className="text-sm text-muted-foreground">
          Confirmando seu acesso...
        </p>
      ) : (
        <>
          <CircleAlert className="size-8 text-destructive" aria-hidden />
          <div className="grid gap-1">
            <h1 className="font-heading text-xl font-semibold">
              Não foi possível confirmar seu acesso
            </h1>
            <p className="text-sm text-muted-foreground">
              Confira sua conexão e tente novamente.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setState("checking")
              setRetryCount((count) => count + 1)
            }}
          >
            Tentar novamente
          </Button>
        </>
      )}
    </main>
  )
}

export function RoleHomeRedirect() {
  const router = useRouter()
  const [retryCount, setRetryCount] = useState(0)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let active = true
    const session = obterSessao()

    if (!session) {
      router.replace("/login")
      return () => {
        active = false
      }
    }

    api
      .get<{ papelUsuario?: unknown }>("/auth/me")
      .then(({ data }) => {
        if (!active) return
        if (!isPapelUsuario(data.papelUsuario)) {
          setHasError(true)
          return
        }
        router.replace(getHomePathForRole(data.papelUsuario))
      })
      .catch((error: unknown) => {
        if (!active) return
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          limparSessao()
          router.replace("/login")
          return
        }
        setHasError(true)
      })

    return () => {
      active = false
    }
  }, [retryCount, router])

  if (!hasError) {
    return (
      <p role="status" className="mx-auto py-16 text-center text-sm text-muted-foreground">
        Direcionando para seu espaço...
      </p>
    )
  }

  return (
    <main className="mx-auto flex min-h-64 max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm text-muted-foreground">
        Não foi possível abrir seu espaço. Confira sua conexão e tente novamente.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setHasError(false)
          setRetryCount((count) => count + 1)
        }}
      >
        Tentar novamente
      </Button>
    </main>
  )
}
