"use client"

import type { ReactNode } from "react"
import { AdminSidebar } from "@/components/layout/admin-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

const sidebarStyle = {
  "--sidebar-width": "calc(var(--spacing) * 72)",
  "--header-height": "calc(var(--spacing) * 12)",
} as React.CSSProperties

export function AdminPageShell({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <SidebarProvider style={sidebarStyle}>
      <AdminSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title={title} />
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-7 px-4 py-6 sm:px-6 md:gap-9 md:py-9">
          <section className="grid gap-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </section>
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
