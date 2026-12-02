import { Star } from "lucide-react"
import type { ProductRatingSummary } from "@/types/product"

export function ProductRating({
  avaliacao,
}: {
  avaliacao?: ProductRatingSummary
}) {
  const total = Math.max(0, avaliacao?.total ?? 0)
  const media = Math.min(5, Math.max(0, avaliacao?.media ?? 0))

  if (total === 0) {
    return (
      <span
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
        aria-label="Sem avaliações"
      >
        <Star className="size-3.5" aria-hidden />
        Sem avaliações
      </span>
    )
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 text-sm"
      aria-label={`Avaliação média ${media.toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })} de 5, com ${total} avaliações`}
    >
      <Star className="size-4 fill-current text-amber-500" aria-hidden />
      <span className="font-medium tabular-nums">
        {media.toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })}
      </span>
      <span className="text-muted-foreground">({total})</span>
    </span>
  )
}
