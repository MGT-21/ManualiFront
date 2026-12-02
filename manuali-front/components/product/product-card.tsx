import { Button } from "@/components/ui/button"
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import Link from "next/link"

import { ProductCardData } from "@/types/product"

import { ShoppingCartPlus } from "lucide-react"
import { useCart } from "@/components/cart/cart-context"
import { ProductImage } from "./product-image"
import { ProductRating } from "./product-rating"

export function ProductCard({
    id,
    nome,
    descricao,
    preco,
    fotos,
    avaliacao,
}: ProductCardData) {
    const { addItem } = useCart()

    return (
        <Link href={`/product/${id}`}>
            <Card className="relative mx-auto w-full max-w-sm pt-0 overflow-hidden">
                <div className="absolute inset-0 z-30 aspect-video bg-black/35" />
                <ProductImage
                    src={fotos[0]}
                    alt={nome}
                    className="relative z-20 aspect-video w-full object-cover"
                />

                <CardHeader className="flex-grow">
                    <CardTitle>{nome}</CardTitle>
                    <CardDescription className="truncate">{descricao}</CardDescription>
                    <ProductRating avaliacao={avaliacao} />
                </CardHeader>
                <CardFooter className="flex justify-between ">
                    <CardTitle>
                        {preco.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                        })}
                    </CardTitle>
                    <Button
                        type="button"
                        onClick={(event) => {
                            event.preventDefault()
                            event.stopPropagation()
                            addItem({ id, name: nome, price: preco })
                        }}
                    >
                        <ShoppingCartPlus className="size-4" />
                        <span className="hidden lg:block">Comprar</span>
                    </Button>
                </CardFooter>
            </Card>
        </Link>
    );
}
