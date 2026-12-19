import { estadoDeJuego, type EstadoDeJuego } from "./estado";

/** Sin mayúsculas, acentos ni signos, para encontrar «Marvel's» al escribir «marvels». */
function simplificar(texto: string): string {
  const sinAcentos = texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const simple = sinAcentos.replace(/['’`]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return simple || sinAcentos.trim();
}

/** Si el nombre contiene todas las palabras buscadas, en cualquier orden. */
export function coincide(nombre: string, buscado: string): boolean {
  const enNombre = simplificar(nombre);
  return simplificar(buscado).split(" ").every((palabra) => enNombre.includes(palabra));
}

export type FiltroDeEstado = "todos" | EstadoDeJuego;

export function totalesPorEstado(juegos: { minutos: number }[]): Record<FiltroDeEstado, number> {
  const totales = { todos: juegos.length, jugado: 0, "apenas-probado": 0, "sin-jugar": 0 };
  for (const { minutos } of juegos) totales[estadoDeJuego(minutos)]++;
  return totales;
}
