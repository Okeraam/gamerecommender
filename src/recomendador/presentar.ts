import type { Idioma } from "@/idiomas/idiomas";
import { textosDe } from "@/idiomas/textos";
import { estadoDeJuego, type EstadoDeJuego } from "@/juegos/estado";
import { paginaEnSteam } from "@/juegos/imagenes";
import type { Grupo, Grupos, Recomendacion } from "@/juegos/recomendacion";
import type { Juego } from "@/steam/biblioteca";
import type { Ficha } from "@/steam/catalogo";
import type { Elegido } from "./ia";

/**
 * Como se guarda en la base de datos. El estado se calcula al mostrarla, porque el Jugador pudo jugarlo después.
 * `resenas`, en español, solo está en las guardadas antes de que hubiera dos idiomas: ahora se guarda la `nota`.
 */
export type Guardada = Pick<Recomendacion, "id" | "nombre" | "motivo" | "imagen" | "fondo"> &
  { nota?: number; resenas?: string; avisos: number[]; precio?: string; gratis?: boolean };
/** Sin `idioma`, los Motivos están en español. */
export type GruposGuardados = Record<Grupo, Guardada[]> & { idioma?: Idioma };

const UN_DIA = 86_400_000;
/** Números de los avisos de Steam. El 3 y el 4, de contenido explícito, nunca llegan aquí. */
const DESNUDEZ = 1, VIOLENCIA = 2, PARA_ADULTOS = 5;

export function guardar(elegidos: Record<Grupo, Elegido[]>, fichas: Map<number, Ficha>, idioma: Idioma): GruposGuardados {
  const completar = (lista: Elegido[]) => lista.flatMap(({ id, motivo }): Guardada[] => {
    const ficha = fichas.get(id);
    if (!ficha) return [];
    const { nombre, imagen, fondo, resenas, avisos, precio, gratis } = ficha;
    return [{ id, motivo, nombre, imagen, fondo, nota: resenas?.nota, avisos, precio, gratis }];
  });
  return { idioma, tienes: completar(elegidos.tienes), descubrir: completar(elegidos.descubrir) };
}

type PorContar = Pick<Guardada, "nota" | "resenas" | "avisos" | "precio" | "gratis"> & { estado?: EstadoDeJuego };

/** Los datos breves de un juego, ya escritos. Lo que no se sabe se calla. */
export function datosDeJuego({ estado, precio, gratis, nota, resenas, avisos }: PorContar, idioma: Idioma): string[] {
  const { estados, juego: t } = textosDe(idioma);
  const contenido = [avisos.includes(VIOLENCIA) && t.violencia, avisos.includes(DESNUDEZ) && t.desnudez].filter((texto) => texto !== false);
  if (contenido.length === 0 && avisos.includes(PARA_ADULTOS)) contenido.push(t.paraAdultos);
  const datos = [
    estado ? estados[estado] : gratis ? t.gratis : precio,
    nota ? t.resenas[nota - 1] : idioma === "es" && resenas && `Reseñas ${resenas.toLowerCase()}`,
    contenido.length > 0 && t.avisoDeSteam(contenido),
  ];
  return datos.filter((dato): dato is string => Boolean(dato));
}

type Momento = { juegos: Juego[]; descartados: Set<number>; fecha: number; idioma: Idioma; ahora?: number };

/** Lo guardado, listo para la pantalla. Quita los Descartados y no enseña precios de más de un día. */
export function presentar(guardados: GruposGuardados, { juegos, descartados, fecha, idioma, ahora = Date.now() }: Momento): Grupos {
  const minutos = new Map(juegos.map((juego) => [juego.id, juego.minutos]));
  const escrito = guardados.idioma ?? "es";
  const convertir = (grupo: Grupo) => guardados[grupo].filter(({ id }) => !descartados.has(id)).map((guardada): Recomendacion => {
    const { id, nombre, motivo, imagen, fondo, precio, gratis, ...resto } = guardada;
    const tiempo = minutos.get(id);
    // Pudo comprarlo después de la Consulta: entonces importa cuánto lo jugó y no el precio.
    const primero = tiempo !== undefined ? { estado: estadoDeJuego(tiempo) } : grupo === "descubrir" && ahora - fecha < UN_DIA ? { precio, gratis } : {};
    const datos = datosDeJuego({ ...resto, ...primero }, idioma);
    return { id, nombre, motivo, imagen, fondo, datos, enlace: paginaEnSteam(id), ...(escrito !== idioma && { idioma: escrito }) };
  });
  return { tienes: convertir("tienes"), descubrir: convertir("descubrir") };
}
