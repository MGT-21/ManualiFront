import type { ReactNode } from "react"
import { Footer } from "@/components/layout/footer"
import { VisitantHeader } from "@/components/layout/header"

export function StorefrontShell({
  children,
  showHeaderSearch = true,
}: {
  children: ReactNode
  showHeaderSearch?: boolean
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <VisitantHeader showSearch={showHeaderSearch} />
      {children}
      <Footer />
    </div>
  )
}
