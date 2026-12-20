import "server-only";
import type { Idioma } from "@/idiomas/idiomas";
import { IMAGENES } from "@/juegos/imagenes";

const API = "https://api.steampowered.com";
/** Steam rechaza la petición si se piden 400 de golpe. */
const FICHAS_POR_PETICION = 200;
const PETICIONES_A_LA_VEZ = 5;

/** Idioma y país con los que se piden nombres, reseñas y precios. */
export const CONTEXTO: Record<Idioma, { language: string; country_code: string }> = {
  es: { language: "spanish", country_code: "MX" },
  en: { language: "english", country_code: "US" },
};

export class ClaveInvalida extends Error {}

export async function pedir<T>(ruta: string, parametros: Record<string, string>, conClave: boolean): Promise<T> {
  const url = new URL(ruta, API);
  url.search = new URLSearchParams(parametros).toString();
  const cabeceras = new Headers();
  if (conClave) {
    const clave = process.env.STEAM_API_KEY?.trim();
    if (!clave) throw new ClaveInvalida("Falta STEAM_API_KEY en .env.local");
    cabeceras.set("x-webapi-key", clave);
  }
  const respuesta = await fetch(url, { headers: cabeceras, cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (conClave && (respuesta.status === 401 || respuesta.status === 403)) {
    throw new ClaveInvalida(`Steam rechazó STEAM_API_KEY (${respuesta.status})`);
  }
  if (!respuesta.ok) throw new Error(`Steam respondió ${respuesta.status} en ${url.pathname}`);
  return ((await respuesta.json()) as { response: T }).response;
}

/** Fichas de la tienda por juego, y si se consiguieron todas. Un lote que falla no estropea los demás. */
export async function pedirFichas<F extends { id: number }>(ids: number[], datos: Record<string, unknown>, idioma: Idioma = "es") {
  const lotes: number[][] = [];
  for (let i = 0; i < ids.length; i += FICHAS_POR_PETICION) lotes.push(ids.slice(i, i + FICHAS_POR_PETICION));

  const fichas = new Map<number, F>();
  let completa = true;
  for (let i = 0; i < lotes.length; i += PETICIONES_A_LA_VEZ) {
    const grupo = await Promise.allSettled(lotes.slice(i, i + PETICIONES_A_LA_VEZ).map((lote) => {
      const pedido = { ids: lote.map((appid) => ({ appid })), context: CONTEXTO[idioma], data_request: datos };
      return pedir<{ store_items?: F[] }>("/IStoreBrowseService/GetItems/v1/", { input_json: JSON.stringify(pedido) }, false);
    }));
    for (const resultado of grupo) {
      if (resultado.status === "fulfilled") {
        for (const ficha of resultado.value.store_items ?? []) fichas.set(ficha.id, ficha);
      } else {
        completa = false;
        console.error("Steam no dio algunas fichas de juegos:", resultado.reason);
      }
    }
  }
  return { fichas, completa };
}

/** Dirección de una imagen a partir del formato que Steam da en la ficha. */
export const direccionDeImagen = (formato: string, archivo: string) => IMAGENES + formato.replace("${FILENAME}", archivo);
