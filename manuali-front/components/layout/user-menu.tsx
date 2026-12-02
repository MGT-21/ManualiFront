"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  Handshake,
  LayoutDashboard,
  LogOutIcon,
  Package,
  Star,
  UserIcon,
} from "lucide-react";
import {
  limparSessao,
  obterSessao,
  SESSION_CHANGE_EVENT,
  type SessaoUsuario,
} from "@/lib/auth";

export function UserMenu() {
  const router = useRouter();
  const [session, setSession] = useState<SessaoUsuario | null>(null);

  useEffect(() => {
    const syncSession = () => setSession(obterSessao());
    syncSession();
    window.addEventListener(SESSION_CHANGE_EVENT, syncSession);
    window.addEventListener("storage", syncSession);

    return () => {
      window.removeEventListener(SESSION_CHANGE_EVENT, syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  function handleLogout() {
    limparSessao();
    setSession(null);
    router.push("/login");
    router.refresh();
  }

  if (!session) {
    return (
      <Button nativeButton={false} render={<Link href="/login" />}>
        Entrar
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon" className="rounded-full">
            <Avatar>
              <AvatarImage src="" alt="minha foto" />
              <AvatarFallback>M</AvatarFallback>
            </Avatar>
          </Button>
        }
      />
      <DropdownMenuContent>
        {session.papelUsuario === "ADMIN" ? (
          <>
            <DropdownMenuItem render={<Link href="/admin" />}>
              <LayoutDashboard />
              Painel administrativo
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/admin/usuarios" />}>
              <UserIcon />
              Usuários
            </DropdownMenuItem>
          </>
        ) : session.papelUsuario === "ARTESAO" ? (
          <>
            <DropdownMenuItem render={<Link href="/artesao" />}>
              <LayoutDashboard />
              Painel do artesão
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/artesao/produtos" />}>
              <Package />
              Meus produtos
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/artesao/loja" />}>
              <Handshake />
              Minha loja
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem render={<Link href="/minha-conta" />}>
              <UserIcon />
              Minha conta
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/meus-pedidos" />}>
              <Package />
              Minhas compras
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/minhas-avaliacoes" />}>
              <Star />
              Minhas avaliações
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          <LogOutIcon />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
