"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FormField } from "@/components/auth/form-field"
import { PasswordInput } from "@/components/auth/password-input"
import { loginSchema, type LoginType, type LoginValues } from "@/lib/validations/auth"
import api from "@/services/api"
import {
  getHomePathForRole,
  isPapelUsuario,
  salvarSessao,
  type SessaoUsuario,
} from "@/lib/auth"

export function LoginForm() {
  const router = useRouter()
  const [erroGeral, setErroGeral] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { tipo: "artesao", email: "", senha: "" },
  })

  const tipo = useWatch({ control, name: "tipo" })

  async function onSubmit(values: LoginValues) {
    setErroGeral(null)
    try {
      const papelDesejado = {
        artesao: "ARTESAO",
        consumidor: "CONSUMIDOR",
        admin: "ADMIN",
      }[values.tipo]
      const { data } = await api.post<SessaoUsuario>("/auth/login", {
        enderecoEmail: values.email,
        senhaAcesso: values.senha,
        papelDesejado,
      })
      if (!isPapelUsuario(data.papelUsuario)) {
        throw new Error("Não foi possível confirmar o perfil da sua conta.")
      }
      salvarSessao(data)
      router.replace(getHomePathForRole(data.papelUsuario))
    } catch (err: unknown) {
      const msg = axios.isAxiosError<{ erro?: string; mensagem?: string }>(err)
        ? err.response?.data?.erro ?? err.response?.data?.mensagem ?? err.message
        : err instanceof Error
          ? err.message
          : "Não foi possível entrar."
      setErroGeral(String(msg))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6">
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Olá novamente!</h1>
        <p className="text-sm text-muted-foreground">
          Escolha como deseja se conectar hoje.
        </p>
      </div>

      <Tabs value={tipo} onValueChange={(v) => setValue("tipo", v as LoginType)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger
            value="artesao"
            className="data-[active]:!bg-primary data-[active]:text-primary-foreground"
          >
            Artesão
          </TabsTrigger>
          <TabsTrigger
            value="consumidor"
            className="data-[active]:!bg-primary data-[active]:text-primary-foreground"
          >
            Consumidor
          </TabsTrigger>
          <TabsTrigger
            value="admin"
            className="data-[active]:!bg-primary data-[active]:text-primary-foreground"
          >
            Admin
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <FormField label="E-mail cadastrado" htmlFor="email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="exemplo@email.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </FormField>

      <FormField
        label="Sua senha"
        htmlFor="senha"
        error={errors.senha?.message}
        action={
          <Link
            href="/recuperar-senha"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            Esqueceu a senha?
          </Link>
        }
      >
        <PasswordInput
          id="senha"
          autoComplete="current-password"
          placeholder="••••••••"
          aria-invalid={!!errors.senha}
          {...register("senha")}
        />
      </FormField>

      {erroGeral && (
        <p className="text-sm text-destructive" role="alert">
          {erroGeral}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Entrando..." : "Entrar no espaço"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Não tem uma conta?{" "}
        <Link href="/registro" className="font-medium text-primary underline-offset-4 hover:underline">
          Criar cadastro
        </Link>
      </p>
    </form>
  )
}
