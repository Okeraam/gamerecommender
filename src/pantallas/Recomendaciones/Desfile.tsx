"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { Portada } from "@/componentes/Portada/Portada";
import type { Imagen } from "@/juegos/imagenes";
import estilos from "./Recomendaciones.module.css";

type Juego = { id: number; nombre: string; imagen: Imagen };
type Props = {
  /** Portadas que pasan de largo. */
  pasan: Juego[];
  /** Portadas sobre las que frena. Mientras faltan, las demás esperan quietas. */
  elegidas?: Juego[];
  alTerminar: () => void;
};

const pausa = (ms: number) => new Promise<void>((listo) => setTimeout(listo, ms));

/** Las portadas de la Biblioteca pasan en gris y frenan sobre las elegidas. */
export function Desfile({ pasan, elegidas, alTerminar }: Props) {
  const fila = useRef<HTMLDivElement>(null);
  const terminar = useEffectEvent(alTerminar);

  useEffect(() => {
    if (!elegidas) return;
    let sigue = true;

    async function mover(caja: HTMLElement) {
      const [primera, destino] = [0, pasan.length].map((i) => caja.children[i] as HTMLElement | undefined);
      const recorrido = `${(primera?.offsetLeft ?? 0) - (destino?.offsetLeft ?? 0)}px 0`;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        caja.style.translate = recorrido;
        await pausa(1500);
      } else {
        // Listas antes de moverse, para que no arranquen a tirones.
        await Promise.race([Promise.all([...caja.querySelectorAll("img")].map((img) => img.decode().catch(() => {}))), pausa(800)]);
        if (!sigue) return;
        const desfile = caja.animate([{ translate: "0 0" }, { translate: recorrido }], { duration: 3200, easing: "cubic-bezier(.3, .45, .15, 1)", fill: "forwards" });
        // Con la pestaña oculta, la animación no avisa de que terminó.
        await Promise.race([desfile.finished.catch(() => {}), pausa(5000)]);
      }
      if (sigue) terminar();
    }

    if (fila.current) void mover(fila.current);
    return () => { sigue = false; };
  }, [pasan.length, elegidas]);

  return (
    <div className={estilos.desfile} aria-hidden="true">
      <div ref={fila} className={estilos.fila}>
        {[...pasan, ...(elegidas ?? [])].map(({ id, nombre, imagen }, i) => (
          <div key={`${i}-${id}`} className={estilos.pasa}>
            <Portada nombre={nombre} imagen={imagen} estado="sin-jugar" ancho="116px" inmediata />
          </div>
        ))}
      </div>
    </div>
  );
}
