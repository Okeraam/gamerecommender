"use client";

import type { ComponentProps } from "react";
import estilos from "./Boton.module.css";

export type VarianteDeBoton = "principal" | "borde" | "borrado" | "texto";

type Props = Omit<ComponentProps<"button">, "className" | "style" | "aria-disabled"> & {
  variante?: VarianteDeBoton;
  /** No se puede volver a pulsar, pero conserva el foco. Cambia también el texto, como "Buscando". */
  trabajando?: boolean;
};

export function Boton({ variante = "principal", trabajando = false, type = "button", onClick, children, ...resto }: Props) {
  return (
    <button
      {...resto}
      type={type}
      className={`${estilos.boton} ${estilos[variante]}`}
      aria-disabled={trabajando || undefined}
      // Cancelar el clic también evita que Enter envíe el formulario desde un campo.
      onClick={trabajando ? (evento) => evento.preventDefault() : onClick}
    >
      {trabajando && <span className={estilos.giro} aria-hidden="true" />}
      {children}
    </button>
  );
}
