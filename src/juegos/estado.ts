import type { Idioma } from "@/idiomas/idiomas";
import { textosDe } from "@/idiomas/textos";

export type EstadoDeJuego = "sin-jugar" | "apenas-probado" | "jugado";

const MINUTOS_PARA_JUGADO = 120;

export function estadoDeJuego(minutos: number): EstadoDeJuego {
  if (minutos === 0) return "sin-jugar";
  return minutos < MINUTOS_PARA_JUGADO ? "apenas-probado" : "jugado";
}

/** Redondea hacia abajo, para no decir "2 h" de un juego que sigue Apenas probado. */
export function textoDeTiempo(minutos: number, idioma: Idioma): string {
  const { estados, numero } = textosDe(idioma);
  if (minutos === 0) return estados["sin-jugar"];
  if (minutos < 60) return `${minutos} min`;
  const horas = minutos < 600 ? Math.floor(minutos / 6) / 10 : Math.floor(minutos / 60);
  return `${numero(horas)} h`;
}
