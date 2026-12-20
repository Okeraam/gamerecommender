import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { borrarCopia, guardarCopia, leerCopia } from "@/datos/bibliotecas";
import { leerBiblioteca, leerNombre, type Biblioteca } from "./biblioteca";

const UN_DIA = 86_400;

export const etiquetaDe = (steamId: string) => `jugador-${steamId}`;

/** `antigua` es cierto si Steam no responde y se enseña la última copia. */
export type BibliotecaGuardada = Biblioteca & { leida: number; antigua?: boolean };

/**
 * Biblioteca del jugador, con la hora a la que se leyó. La copia dura 24 horas si salió entera.
 * Está en la base de datos. Si esta no responde, vive en la memoria del servidor hasta que se reinicie.
 */
export async function bibliotecaGuardada(steamId: string): Promise<BibliotecaGuardada> {
  "use cache";
  cacheTag(etiquetaDe(steamId));
  const { duracion, ...biblioteca } = await buscarBiblioteca(steamId);
  if (duracion === "dia") cacheLife({ stale: 300, revalidate: UN_DIA, expire: UN_DIA });
  else if (duracion === "minutos") cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  else cacheLife("seconds");
  return biblioteca;
}

/** `duracion` es cuánto conviene recordarla en memoria: poco si la base de datos ya la tiene. */
export async function buscarBiblioteca(steamId: string): Promise<BibliotecaGuardada & { duracion: "dia" | "minutos" | "segundos" }> {
  const copia = await leerCopia(steamId);
  if (copia.estado === "guardada" && !copia.caducada && Date.now() - copia.leida < UN_DIA * 1000) {
    return { estado: "lista", juegos: copia.juegos, completa: true, leida: copia.leida, duracion: "minutos" };
  }

  const biblioteca = await leerBiblioteca(steamId);
  const leida = Date.now();
  switch (biblioteca.estado) {
    case "lista": {
      if (!biblioteca.completa) return { ...biblioteca, leida, duracion: "segundos" };
      const guardada = copia.estado !== "sin-respuesta" && (await guardarCopia(steamId, biblioteca.juegos, leida));
      return { ...biblioteca, leida, duracion: guardada ? "minutos" : "dia" };
    }
    case "sin-respuesta":
      if (copia.estado !== "guardada") return { ...biblioteca, leida, duracion: "segundos" };
      return { estado: "lista", juegos: copia.juegos, completa: true, leida: copia.leida, antigua: true, duracion: "segundos" };
    default:
      // Si el jugador ocultó sus juegos, no se conserva lo que antes era público.
      if (copia.estado === "guardada") await borrarCopia(steamId);
      return { ...biblioteca, leida, duracion: "segundos" };
  }
}

export async function nombreGuardado(steamId: string) {
  "use cache";
  cacheTag(etiquetaDe(steamId));
  const nombre = await leerNombre(steamId);
  if (nombre) cacheLife({ stale: 300, revalidate: UN_DIA, expire: UN_DIA });
  else cacheLife("seconds");
  return nombre;
}
