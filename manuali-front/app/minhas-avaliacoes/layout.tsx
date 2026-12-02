import type { ReactNode } from "react"
import { RoleGuard } from "@/components/auth/role-guard"

export default function ReviewsLayout({ children }: { children: ReactNode }) {
  return <RoleGuard role="CONSUMIDOR">{children}</RoleGuard>
}
