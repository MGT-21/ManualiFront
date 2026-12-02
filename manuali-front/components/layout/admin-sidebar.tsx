"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { NavMain } from "@/components/nav-main"
import { DashboardSidebarFrame } from "@/components/layout/dashboard-sidebar-frame"
import {
  BarChart3,
  Handshake,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UsersRound,
} from "lucide-react"

export function AdminSidebar({
  ...props
}: React.ComponentProps<typeof DashboardSidebarFrame>) {
  const pathname = usePathname()
  const items = [
    { title: "Início", url: "/admin", icon: <LayoutDashboard /> },
    { title: "Vendas", url: "/admin/vendas", icon: <ShoppingBag /> },
    { title: "Produtos", url: "/admin/produtos", icon: <Package /> },
    { title: "Usuários", url: "/admin/usuarios", icon: <UsersRound /> },
    { title: "Artesãos", url: "/admin/artesaos", icon: <Handshake /> },
    { title: "Relatórios", url: "/admin/relatorios", icon: <BarChart3 /> },
  ].map((item) => ({
    ...item,
    isActive: pathname === item.url,
  }))

  return (
    <DashboardSidebarFrame
      {...props}
      user={{ name: "Admin", email: "Administrador" }}
    >
      <NavMain items={items} showQuickActions={false} />
    </DashboardSidebarFrame>
  )
}
