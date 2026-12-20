import "server-only";
import type { Idioma } from "@/idiomas/idiomas";

/**
 * Dirección pública de la página, sin barra final.
 * Se configura en lugar de leerla de la petición: quien la envía puede inventarla,
 * y con ella haría pasar por nuestra una entrada que Steam concedió a otro sitio.
 */
export function sitio(): string {
  const valor = process.env.SITIO_URL?.trim();
  if (!valor) throw new Error("Falta SITIO_URL. Mira .env.example");
  return new URL(valor).origin;
}

/** Adonde Steam devuelve al jugador, que sigue en su idioma. `estado` une la vuelta con el navegador que empezó la entrada. */
export function direccionDeVuelta(estado: string, idioma: Idioma): URL {
  const vuelta = new URL("/entrar/vuelta", sitio());
  vuelta.searchParams.set("estado", estado);
  if (idioma !== "es") vuelta.searchParams.set("idioma", idioma);
  return vuelta;
}
