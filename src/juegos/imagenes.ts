/** Carpeta pública de Steam con las imágenes de cada juego. */
export const IMAGENES = "https://shared.akamai.steamstatic.com/store_item_assets/";

/** Dos tamaños de la misma imagen. `grande` falta si Steam no la tiene. */
export type Imagen = { normal: string; grande?: string };

/** Dirección habitual de la portada. Algunos juegos recientes usan otra, que Steam da en su ficha. */
export function portadaHabitual(id: number): Imagen {
  const carpeta = `${IMAGENES}steam/apps/${id}`;
  return { normal: `${carpeta}/library_600x900.jpg`, grande: `${carpeta}/library_600x900_2x.jpg` };
}

export const paginaEnSteam = (id: number) => `https://store.steampowered.com/app/${id}`;
