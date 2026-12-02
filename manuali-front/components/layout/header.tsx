"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { UserMenu } from "@/components/layout/user-menu";
import { NavMenu } from "@/components/layout/nav-menu"
import { SearchBar } from "@/components/layout/search-bar";
import { CartMenu } from "@/components/layout/cart-menu";
import {
    obterSessao,
    SESSION_CHANGE_EVENT,
    type PapelUsuario,
} from "@/lib/auth";



export function VisitantHeader({ showSearch = true }: { showSearch?: boolean }) {
    const [role, setRole] = useState<PapelUsuario | null>(null);

    useEffect(() => {
        const syncRole = () => setRole(obterSessao()?.papelUsuario ?? null);
        syncRole();
        window.addEventListener(SESSION_CHANGE_EVENT, syncRole);
        window.addEventListener("storage", syncRole);

        return () => {
            window.removeEventListener(SESSION_CHANGE_EVENT, syncRole);
            window.removeEventListener("storage", syncRole);
        };
    }, []);

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
                <NavMenu />

                <Link href="/" className="hidden md:flex items-center gap-2.5 group shrink-0">
                    <Logo />
                </Link>
                <nav className="hidden items-center gap-6 md:flex">
                    <Link href="/acervo" className="text-sm font-medium text-marrom-escuro hover:text-terracota transition-colors">
                        Acervo completo
                    </Link>
                    <Link href="/lojas" className="text-sm font-medium text-marrom-escuro hover:text-terracota transition-colors">
                        Artesãos
                    </Link>
                    <Link href="/sobre" className="text-sm font-medium text-marrom-escuro hover:text-terracota transition-colors">
                        Sobre nós
                    </Link>
                </nav>
                <div className="flex gap-2">
                    {role !== "ARTESAO" && role !== "ADMIN" && <CartMenu />}
                    {showSearch && <SearchBar />}
                    <UserMenu />
                </div>
            </div>
        </header>
    );
}
