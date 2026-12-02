import Image from "next/image"
import { StorefrontShell } from "@/components/layout/storefront-shell"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Heart, MapPin, Users } from "lucide-react"

export default function AboutPage() {
  return (
    <StorefrontShell>
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-8 sm:px-6 sm:py-12">
        <section className="relative isolate overflow-hidden rounded-3xl bg-marrom-900 text-white shadow-xl">
          <Image
            src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1600&q=80"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-marrom-900 via-marrom-900/90 to-marrom-900/45" />
          <div className="relative z-10 max-w-3xl space-y-6 px-6 py-14 sm:px-12 sm:py-20">
            <span className="inline-flex rounded-full bg-terracota px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-white uppercase">
              Manuali Pernambuco
            </span>
            <div className="space-y-4">
              <h1 className="font-heading text-4xl leading-tight font-bold tracking-tight sm:text-6xl">
                Histórias feitas à mão.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-creme-100 sm:text-lg">
                A Manuali aproxima pessoas do artesanato e dos artesãos que
                transformam criatividade, tradição e dedicação em peças únicas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/acervo" />}
                className="rounded-xl bg-terracota-600 text-white hover:bg-terracota-700"
              >
                Explorar o acervo
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/lojas" />}
                className="rounded-xl border-white/50 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                Conhecer os artesãos
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl space-y-4 text-center">
          <p className="text-sm font-bold tracking-[0.18em] text-terracota uppercase">
            Quem somos
          </p>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-marrom-900 sm:text-4xl">
            Um espaço para valorizar o feito à mão
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Somos uma vitrine digital dedicada ao encontro entre quem cria e
            quem valoriza o artesanato. Reunimos lojas e produtos para que cada
            pessoa possa descobrir novas expressões, conhecer seus criadores e
            encontrar peças com significado.
          </p>
        </section>

        <section className="space-y-6">
          <div className="space-y-2 text-center">
            <p className="text-sm font-bold tracking-[0.18em] text-terracota uppercase">
              Nossa essência
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-marrom-900">
              O que nos move
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="h-full gap-4 border-border/80 p-6 shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-terracota/10 text-terracota">
                <Heart className="size-6" aria-hidden />
              </span>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-marrom-900">
                  Valorizar quem cria
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  Cada peça carrega tempo, técnica e dedicação. Queremos dar
                  visibilidade a esse trabalho e às pessoas por trás dele.
                </p>
              </div>
            </Card>
            <Card className="h-full gap-4 border-border/80 p-6 shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-terracota/10 text-terracota">
                <MapPin className="size-6" aria-hidden />
              </span>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-marrom-900">
                  Celebrar nossas raízes
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  O artesanato expressa a diversidade cultural de Pernambuco e
                  mantém vivos saberes que passam de pessoa para pessoa.
                </p>
              </div>
            </Card>
            <Card className="h-full gap-4 border-border/80 p-6 shadow-sm">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-terracota/10 text-terracota">
                <Users className="size-6" aria-hidden />
              </span>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-marrom-900">
                  Aproximar pessoas
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  Conectamos compradores a ateliês e criações, tornando mais
                  fácil descobrir e apoiar o trabalho artesanal.
                </p>
              </div>
            </Card>
          </div>
        </section>

        <section className="grid gap-6 overflow-hidden rounded-3xl bg-creme-200 p-6 sm:p-10 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div className="space-y-3">
            <p className="text-sm font-bold tracking-[0.18em] text-terracota uppercase">
              Feito por pessoas
            </p>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-marrom-900">
              Do ateliê para perto de você
            </h2>
          </div>
          <div className="space-y-4 text-muted-foreground">
            <p className="leading-relaxed">
              Para quem compra, a Manuali é um convite para explorar peças
              autênticas e conhecer novos ateliês. Para quem produz, é um espaço
              para apresentar criações e compartilhar seu trabalho com mais
              pessoas.
            </p>
            <p className="leading-relaxed">
              Acreditamos que escolher o feito à mão também é reconhecer o
              cuidado, a identidade e a história presentes em cada criação.
            </p>
          </div>
        </section>

        <section className="rounded-3xl bg-marrom-900 px-6 py-10 text-center text-white sm:px-10 sm:py-12">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Descubra algo feito com intenção.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-marrom-200">
            Explore o acervo, conheça os artesãos e encontre sua próxima peça
            favorita.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/acervo" />}
            className="mt-6 rounded-xl bg-terracota-600 text-white hover:bg-terracota-700"
          >
            Conhecer o acervo
          </Button>
        </section>
      </main>
    </StorefrontShell>
  )
}
