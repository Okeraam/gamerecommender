"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTextos } from "@/idiomas/contexto";
import type { VarianteDeBoton } from "./Boton";
import estilos from "./Boton.module.css";

type Props = {
  href: string;
  variante?: VarianteDeBoton;
  nuevaPestana?: boolean;
  children: ReactNode;
};

/** Para ir a otro sitio. Para hacer algo en la página, usa Boton. */
export function EnlaceBoton({ href, variante = "principal", nuevaPestana = false, children }: Props) {
  const t = useTextos();
  const clase = `${estilos.boton} ${estilos[variante]}`;
  if (!nuevaPestana) return <Link href={href} className={clase}>{children}</Link>;
  return (
    <a href={href} className={clase} target="_blank" rel="noopener">
      {children}{" "}<span className="oculto">{t.enOtraPestana}</span>
    </a>
  );
}
