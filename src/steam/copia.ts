import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { leerBiblioteca, leerNombre } from "./biblioteca";

export const etiquetaDe = (steamId: string) => `jugador-${steamId}`;

/**
 * Biblioteca del jugador, con la hora a la que se leyó. La copia dura 24 horas si salió entera.
 * Vive en la memoria del servidor y se pierde al reiniciarlo.
 */
export async function bibliotecaGuardada(steamId: string) {
  "use cache";
  cacheTag(etiquetaDe(steamId));
  const biblioteca = await leerBiblioteca(steamId);
  if (biblioteca.estado === "lista" && biblioteca.completa) cacheLife({ stale: 300, revalidate: 86_400, expire: 86_400 });
  else cacheLife("seconds");
  return { ...biblioteca, leida: Date.now() };
}

export async function nombreGuardado(steamId: string) {
  "use cache";
  cacheTag(etiquetaDe(steamId));
  const nombre = await leerNombre(steamId);
  if (nombre) cacheLife({ stale: 300, revalidate: 86_400, expire: 86_400 });
  else cacheLife("seconds");
  return nombre;
}
