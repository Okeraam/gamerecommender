"use client";

import { useIdioma, useTextos } from "@/idiomas/contexto";
import { estadoDeJuego, textoDeTiempo } from "@/juegos/estado";
import type { Imagen } from "@/juegos/imagenes";
import { Portada } from "./Portada";
import estilos from "./Portada.module.css";

type Props = {
  nombre: string;
  minutos: number;
  imagen: Imagen;
  /** Página del juego en Steam. */
  enlace: string;
  inmediata?: boolean;
};

export function PortadaDeBiblioteca({ nombre, minutos, imagen, enlace, inmediata }: Props) {
  const idioma = useIdioma();
  const t = useTextos();
  return (
    <a className={estilos.juego} href={enlace} target="_blank" rel="noopener">
      <Portada nombre={nombre} imagen={imagen} estado={estadoDeJuego(minutos)} ancho="(max-width: 860px) 33vw, 200px" inmediata={inmediata} />
      <span className={estilos.titulo}>{nombre}</span>{" "}
      <span className={estilos.tiempo}>{textoDeTiempo(minutos, idioma)}</span>{" "}
      <span className="oculto">{t.biblioteca.abreSteam}</span>
    </a>
  );
}
