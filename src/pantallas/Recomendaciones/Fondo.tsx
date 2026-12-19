"use client";

import { useEffect, useState } from "react";
import type { Imagen } from "@/juegos/imagenes";
import type { Recomendacion } from "@/juegos/recomendacion";
import estilos from "./Fondo.module.css";

type Juego = Pick<Recomendacion, "id" | "imagen" | "fondo">;
type Capa = { clave: number; juego: Juego };

/** La imagen cubre 860 px de alto con su forma alargada, así que se ve a más del ancho de la pantalla. */
const ANCHO = "2664px";
const EN_COMPUTADORA = "(min-width: 861px)";
const tamanos = ({ normal, grande }: Imagen) => grande && `${normal} 1920w, ${grande} 3840w`;

type Props = {
  juego?: Juego;
  /** El que vendría después. Se descarga por adelantado para que el cambio se vea nítido desde el principio. */
  siguiente?: Juego;
  /** Se apaga mientras la IA elige. */
  apagado: boolean;
};

/** Imagen del juego destacado, detrás de la página. Al cambiar, la nueva se funde sobre la anterior. */
export function Fondo({ juego, siguiente, apagado }: Props) {
  const [capas, setCapas] = useState<Capa[]>(juego ? [{ clave: 0, juego }] : []);
  const ultima = capas.at(-1);
  if (juego && ultima?.juego.id !== juego.id) setCapas([...capas.slice(-1), { clave: (ultima?.clave ?? 0) + 1, juego }]);

  useEffect(() => {
    if (!siguiente?.fondo) return;
    const imagen = new Image();
    imagen.fetchPriority = "low";
    const varias = tamanos(siguiente.fondo);
    if (varias && matchMedia(EN_COMPUTADORA).matches) {
      imagen.sizes = ANCHO;
      imagen.srcset = varias;
    } else imagen.src = siguiente.fondo.normal;
  }, [siguiente]);

  return (
    <div className={estilos.fondo} aria-hidden="true">
      <div className={estilos.capas} data-apagado={apagado || !juego || undefined}>
        {capas.map((capa) => (
          <div
            key={capa.clave}
            className={capa.clave === 0 ? estilos.capa : `${estilos.capa} ${estilos.nueva}`}
            // Cuando la nueva ya la tapa, la anterior sobra.
            onAnimationEnd={(evento) => {
              if (evento.target === evento.currentTarget) setCapas((hay) => hay.filter(({ clave }) => clave >= capa.clave));
            }}
          >
            <ImagenDeFondo juego={capa.juego} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* eslint-disable @next/next/no-img-element -- Steam ya da los tamaños y next/image no permite indicarlos. */
function ImagenDeFondo({ juego: { imagen, fondo } }: { juego: Juego }) {
  const [estado, setEstado] = useState<"cargando" | "lista" | "fallida">("cargando");
  return (
    <>
      {/* La portada ya está descargada por el carrusel: cubre la espera, y es el fondo si no hay otro */}
      <img src={imagen.normal} alt="" className={estilos.difusa} />
      {fondo && estado !== "fallida" && (
        <picture>
          {fondo.grande && <source media={EN_COMPUTADORA} srcSet={tamanos(fondo)} sizes={ANCHO} />}
          <img
            // Si terminó antes de que React arrancara, onLoad y onError ya no llegan.
            ref={(img) => { if (img?.complete) setEstado(img.naturalWidth ? "lista" : "fallida"); }}
            onLoad={() => setEstado("lista")}
            onError={() => setEstado("fallida")}
            src={fondo.normal}
            alt=""
            fetchPriority="high"
            className={estilos.nitida}
            data-lista={estado === "lista" || undefined}
          />
        </picture>
      )}
    </>
  );
}
