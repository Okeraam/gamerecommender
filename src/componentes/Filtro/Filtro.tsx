"use client";

import type { ComponentProps } from "react";
import { Portada } from "@/componentes/Portada/Portada";
import { useTextos } from "@/idiomas/contexto";
import { estadoDeJuego } from "@/juegos/estado";
import type { Juego } from "@/steam/biblioteca";
import estilos from "./Filtro.module.css";

type Props = Omit<ComponentProps<"button">, "className" | "style" | "type" | "children" | "aria-pressed"> & {
  nombre: string;
  /** Cuántos juegos cumplen el filtro. */
  total: number;
  /** Qué parte de la Biblioteca son, de 0 a 1. */
  parte: number;
  /** Juegos que lo representan: uno, o cuatro en mosaico. */
  muestra: Pick<Juego, "id" | "nombre" | "minutos" | "imagen">[];
  elegido: boolean;
};

export function Filtro({ nombre, total, parte, muestra, elegido, ...resto }: Props) {
  const { numero } = useTextos();
  return (
    <button {...resto} type="button" className={estilos.filtro} aria-pressed={elegido}>
      <span className={estilos.muestra} data-mosaico={muestra.length > 1 || undefined} aria-hidden="true">
        {muestra.map((juego) => <Portada key={juego.id} nombre="" imagen={juego.imagen} estado={estadoDeJuego(juego.minutos)} ancho="32px" inmediata />)}
      </span>
      <span className={estilos.nombre} data-texto={nombre}>{nombre}</span>{" "}
      <span className={estilos.total}>{numero(total)}</span>
      <span className={estilos.barra} aria-hidden="true"><span style={{ width: `${parte * 100}%` }} /></span>
    </button>
  );
}
