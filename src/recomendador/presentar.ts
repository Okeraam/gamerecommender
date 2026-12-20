import { estadoDeJuego } from "@/juegos/estado";
import { paginaEnSteam } from "@/juegos/imagenes";
import type { Grupo, Grupos, Recomendacion } from "@/juegos/recomendacion";
import type { Juego } from "@/steam/biblioteca";
import type { Ficha } from "@/steam/catalogo";
import type { Elegido } from "./ia";

/** Como se guarda en la base de datos. El estado se calcula al mostrarla, porque el Jugador pudo jugarlo después. */
export type Guardada = Pick<Recomendacion, "id" | "nombre" | "motivo" | "imagen" | "fondo"> & { resenas?: string; avisos: number[]; precio?: string };
export type GruposGuardados = Record<Grupo, Guardada[]>;

const UN_DIA = 86_400_000;
const ESTADOS = { "sin-jugar": "Sin jugar", "apenas-probado": "Apenas probado", jugado: "Jugado" };
/** Los avisos 3 y 4, de contenido explícito, nunca llegan aquí. */
const AVISOS = new Map([[2, "violencia frecuente"], [1, "algo de desnudez o contenido sexual"]]);
const CONTENIDO_PARA_ADULTOS = 5;

export function guardar(elegidos: Record<Grupo, Elegido[]>, fichas: Map<number, Ficha>): GruposGuardados {
  const completar = (lista: Elegido[]) => lista.flatMap(({ id, motivo }): Guardada[] => {
    const ficha = fichas.get(id);
    if (!ficha) return [];
    return [{ id, motivo, nombre: ficha.nombre, imagen: ficha.imagen, fondo: ficha.fondo, resenas: ficha.resenas?.texto, avisos: ficha.avisos, precio: ficha.precio }];
  });
  return { tienes: completar(elegidos.tienes), descubrir: completar(elegidos.descubrir) };
}

function textoDeAvisos(avisos: number[]): string | undefined {
  const textos = [...AVISOS].filter(([aviso]) => avisos.includes(aviso)).map(([, texto]) => texto);
  if (textos.length === 0 && avisos.includes(CONTENIDO_PARA_ADULTOS)) textos.push("contenido para adultos");
  return textos.length > 0 ? `Aviso de Steam: ${textos.join(" y ")}` : undefined;
}

type Momento = { juegos: Juego[]; descartados: Set<number>; fecha: number; ahora?: number };

/** Lo guardado, listo para la pantalla. Quita los Descartados y no enseña precios de más de un día. */
export function presentar(guardados: GruposGuardados, { juegos, descartados, fecha, ahora = Date.now() }: Momento): Grupos {
  const minutos = new Map(juegos.map((juego) => [juego.id, juego.minutos]));
  const convertir = (grupo: Grupo) => guardados[grupo].filter(({ id }) => !descartados.has(id)).map((guardada): Recomendacion => {
    const { id, nombre, motivo, imagen, fondo, resenas, avisos, precio } = guardada;
    const tiempo = minutos.get(id);
    // Pudo comprarlo después de la Consulta: entonces importa cuánto lo jugó y no el precio.
    const primero = tiempo !== undefined ? ESTADOS[estadoDeJuego(tiempo)] : grupo === "descubrir" && ahora - fecha < UN_DIA ? precio : undefined;
    const datos = [primero, resenas && `Reseñas ${resenas.toLowerCase()}`, textoDeAvisos(avisos)].filter((dato) => dato !== undefined && dato !== "");
    return { id, nombre, motivo, imagen, fondo, datos: datos as string[], enlace: paginaEnSteam(id) };
  });
  return { tienes: convertir("tienes"), descubrir: convertir("descubrir") };
}
