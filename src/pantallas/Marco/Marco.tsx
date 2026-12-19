import Link from "next/link";
import type { ReactNode } from "react";
import estilos from "./Marco.module.css";

type Props = {
  filtros?: ReactNode;
  /** Lo que va al final del menú: la cuenta o el botón para entrar. */
  pie?: ReactNode;
  /** En celular, el pie ocupa su propia fila en lugar de ir junto al nombre de la página. */
  pieAncho?: boolean;
  children: ReactNode;
};

/** Menú y contenido. Es lo que comparten todas las pantallas menos la de bienvenida. */
export function Marco({ filtros, pie, pieAncho = false, children }: Props) {
  return (
    <div className={estilos.pagina}>
      <header className={estilos.menu}>
        <Link href="/" className={estilos.marca}>Game Recommender</Link>
        {filtros && <nav aria-label="Filtrar la biblioteca" className={estilos.filtros}>{filtros}</nav>}
        {pie && <div className={pieAncho ? `${estilos.pie} ${estilos.ancho}` : estilos.pie}>{pie}</div>}
      </header>
      <main className={estilos.contenido}>{children}</main>
    </div>
  );
}
