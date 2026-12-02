"use client"

import * as React from "react"
import Link from "next/link"
import { NavUser } from "@/components/nav-user"
import { Logo } from "@/components/shared/logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const defaultUser = {
  name: "Meu espaço",
  email: "",
}

type DashboardSidebarFrameProps = React.ComponentProps<typeof Sidebar> & {
  user?: React.ComponentProps<typeof NavUser>["user"]
}

export function DashboardSidebarFrame({
  children,
  user = defaultUser,
  ...props
}: DashboardSidebarFrameProps) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<Link href="/" />}
            >
              <Logo className="h-10 flex-none" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>{children}</SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
