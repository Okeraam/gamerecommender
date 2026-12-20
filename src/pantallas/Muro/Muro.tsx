"use client";

import { useState } from "react";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { Portada } from "@/componentes/Portada/Portada";
import { useTextos } from "@/idiomas/contexto";
import { estadoDeJuego } from "@/juegos/estado";
import type { Juego } from "@/steam/biblioteca";
import estilos from "./Muro.module.css";

const COLUMNAS = 6;
/** Los juegos llegan de más a menos jugados. Así se alternan las portadas en color y en gris a lo largo de la columna. */
const ORDEN = [0, 3, 1, 4, 2, 5];
/** Cada columna se repite para que la vuelta no se note. Con tres, siempre queda cubierta aunque la pantalla sea muy alta. */
const COPIAS = [0, 1, 2];

/** Portadas que suben y bajan sin fin detrás de la bienvenida. Son decorativas, y se pueden detener. */
export function Muro({ juegos }: { juegos: Juego[] }) {
  const t = useTextos().inicio;
  const [quieto, setQuieto] = useState(false);
  return (
    <>
      <div className={estilos.muro} data-quieto={quieto || undefined} aria-hidden="true">
        {Array.from({ length: COLUMNAS }, (_, columna) => (
          <div key={columna} className={estilos.columna}>
            {COPIAS.map((copia) => ORDEN.flatMap((fila) => juegos[fila * COLUMNAS + columna] ?? []).map(({ id, nombre, minutos, imagen }) => (
              <div key={`${copia}-${id}`} className={estilos.hueco}>
                {/* En celular no se ven las dos últimas columnas: sus portadas solo se cargan si hacen falta */}
                <Portada nombre={nombre} imagen={imagen} estado={estadoDeJuego(minutos)} ancho="(max-width: 860px) 25vw, 11vw" inmediata={copia === 0 && columna < 4} />
              </div>
            )))}
          </div>
        ))}
      </div>
      <div className={estilos.control}>
        <BotonIcono icono={quieto ? "reanudar" : "pausar"} nombre={quieto ? t.moverPortadas : t.detenerPortadas} onClick={() => setQuieto(!quieto)} />
      </div>
    </>
  );
}
