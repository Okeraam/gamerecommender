"use client";

import type { ComponentProps } from "react";
import { useTextos } from "@/idiomas/contexto";
import estilos from "./Filtro.module.css";

type Props = Omit<ComponentProps<"button">, "className" | "style" | "type" | "children" | "aria-pressed"> & {
  nombre: string;
  /** Cuántos juegos cumplen el filtro. */
  total: number;
  elegido: boolean;
};

export function Filtro({ nombre, total, elegido, ...resto }: Props) {
  const { numero } = useTextos();
  return (
    <button {...resto} type="button" className={estilos.filtro} aria-pressed={elegido}>
      <span className={estilos.nombre} data-texto={nombre}>{nombre}</span>{" "}
      <span className={estilos.total}>{numero(total)}</span>
    </button>
  );
}
