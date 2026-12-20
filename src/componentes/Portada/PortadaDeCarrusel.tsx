"use client";

import type { ComponentProps } from "react";
import { useTextos } from "@/idiomas/contexto";
import type { Imagen } from "@/juegos/imagenes";
import { Portada } from "./Portada";
import estilos from "./Portada.module.css";

type Props = Omit<ComponentProps<"button">, "className" | "style" | "type" | "children" | "aria-label" | "aria-current"> & {
  nombre: string;
  imagen: Imagen;
  posicion: number;
  total: number;
  elegida: boolean;
};

export function PortadaDeCarrusel({ nombre, imagen, posicion, total, elegida, ...resto }: Props) {
  const t = useTextos();
  return (
    <button
      {...resto}
      type="button"
      className={estilos.ficha}
      aria-label={t.recomendaciones.posicion(nombre, posicion, total)}
      aria-current={elegida || undefined}
    >
      <Portada nombre={nombre} imagen={imagen} ancho="148px" inmediata />
    </button>
  );
}
