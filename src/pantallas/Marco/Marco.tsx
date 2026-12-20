"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CambioDeIdioma } from "@/componentes/CambioDeIdioma/CambioDeIdioma";
import { Logo } from "@/componentes/Logo/Logo";
import { useIdioma, useTextos } from "@/idiomas/contexto";
import { ruta, type Pagina } from "@/idiomas/idiomas";
import estilos from "./Marco.module.css";

type Props = {
  /** A cuál lleva el cambio de idioma. */
  pagina: Pagina;
  filtros?: ReactNode;
  /** Lo que va al final del menú: la cuenta o el botón para entrar. */
  pie?: ReactNode;
  /** En celular, el pie ocupa su propia fila en lugar de ir junto al nombre de la página. */
  pieAncho?: boolean;
  children: ReactNode;
};

/** Menú y contenido. Es lo que comparten todas las pantallas menos la de bienvenida. */
export function Marco({ pagina, filtros, pie, pieAncho = false, children }: Props) {
  const idioma = useIdioma();
  const t = useTextos();
  return (
    <div className={estilos.pagina}>
      <header className={filtros ? estilos.menu : `${estilos.menu} ${estilos.corto}`}>
        <Link href={ruta("inicio", idioma)} className={estilos.marca}><Logo />Game Recommender</Link>
        {filtros && <nav aria-label={t.biblioteca.filtrar} className={estilos.filtros}>{filtros}</nav>}
        <div className={estilos.idioma}><CambioDeIdioma pagina={pagina} /></div>
        {pie && <div className={pieAncho ? `${estilos.pie} ${estilos.ancho}` : estilos.pie}>{pie}</div>}
      </header>
      <main className={estilos.contenido}>{children}</main>
    </div>
  );
}
