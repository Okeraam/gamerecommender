"use client";

import { useState } from "react";
import type { EstadoDeJuego } from "@/juegos/estado";
import estilos from "./Portada.module.css";

/** Steam ofrece cada portada en 300 × 450 y 600 × 900. */
export type ImagenDePortada = { normal: string; grande?: string };

type Props = {
  nombre: string;
  imagen: ImagenDePortada;
  /** Decide cuánto color tiene. Un juego que no está en la Biblioteca va a todo color. */
  estado?: EstadoDeJuego;
  /** Ancho con que se muestra, en el formato del atributo `sizes`. */
  ancho: string;
  /** Para las que se ven al abrir la página. Las demás cargan al acercarse. */
  inmediata?: boolean;
};

export function Portada({ nombre, imagen, estado = "jugado", ancho, inmediata = false }: Props) {
  const [fallida, setFallida] = useState<string>();
  const avisarFallo = () => setFallida(imagen.normal);

  return (
    <span className={estilos.portada} data-estado={estado}>
      {fallida === imagen.normal ? (
        <span className={estilos.respaldo} aria-hidden="true">{nombre}</span>
      ) : (
        // Steam ya da los dos tamaños y next/image no permite indicarlos.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          // Si falló antes de que React arrancara, onError ya no llega.
          ref={(img) => { if (img?.complete && img.naturalWidth === 0) avisarFallo(); }}
          onError={avisarFallo}
          loading={inmediata ? "eager" : "lazy"}
          decoding="async"
          src={imagen.normal}
          srcSet={imagen.grande && `${imagen.normal} 300w, ${imagen.grande} 600w`}
          sizes={imagen.grande && ancho}
          alt=""
          width={300}
          height={450}
          className={estilos.imagen}
        />
      )}
    </span>
  );
}
