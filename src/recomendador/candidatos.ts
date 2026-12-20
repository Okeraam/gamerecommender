import type { Juego } from "@/steam/biblioteca";
import { estadoDeJuego } from "@/juegos/estado";

/** Lo que se necesita de una ficha de Steam para ordenar. */
type Ficha = { id: number; etiquetas: number[]; resenas?: { positivas: number; total: number } };
/** Cuánto le gusta cada etiqueta al Jugador. */
export type Gustos = Map<number, number>;
/** El Ajuste, ya convertido en etiquetas. */
export type Pedido = { buscar: number[]; evitar: number[] };

const POR_SECCION = 40;
/** Con menos, la IA casi no tendría dónde elegir: se completa con lo ya recomendado. */
const MINIMO = 10;
const BUSQUEDAS = 12;
/** Con pocas reseñas no se sabe si un juego es bueno. */
const RESENAS_MINIMAS = 200;

/** Las primeras etiquetas de un juego lo describen mejor que las últimas. */
const pesoPorPosicion = (posicion: number) => 1 - posicion / 16;
const principales = ({ etiquetas }: Ficha) => etiquetas.slice(0, 12);

/**
 * Cada etiqueta suma según las horas de los juegos Jugados que la tienen. Las horas se suavizan para que uno con
 * 2,000 no tape a los demás, y las etiquetas que lleva casi toda la Biblioteca pesan menos, porque no dicen nada.
 */
export function calcularGustos(juegos: Juego[], fichas: Map<number, Ficha>): Gustos {
  const repetida = new Map<number, number>();
  for (const { id } of juegos) for (const etiqueta of fichas.get(id)?.etiquetas ?? []) repetida.set(etiqueta, (repetida.get(etiqueta) ?? 0) + 1);

  const gustos: Gustos = new Map();
  for (const { id, minutos } of juegos) {
    const ficha = fichas.get(id);
    if (!ficha || estadoDeJuego(minutos) !== "jugado") continue;
    const horas = Math.log2(1 + minutos / 60);
    principales(ficha).forEach((etiqueta, i) => {
      const rareza = Math.log(1 + juegos.length / (repetida.get(etiqueta) ?? 1));
      gustos.set(etiqueta, (gustos.get(etiqueta) ?? 0) + horas * pesoPorPosicion(i) * rareza);
    });
  }
  return new Map([...gustos].sort(([, a], [, b]) => b - a));
}

/** Combinaciones de etiquetas con las que buscar en el Catálogo. Con un Ajuste, mandan las suyas. */
export function combinaciones(gustos: Gustos, { buscar, evitar }: Pedido): number[][] {
  const gustan = [...gustos.keys()].filter((etiqueta) => !evitar.includes(etiqueta) && !buscar.includes(etiqueta));
  const parejas = (lista: number[]) =>
    lista.flatMap((a, i) => lista.slice(i + 1).map((b, j) => ({ par: [a, b], orden: 2 * i + j }))).sort((a, b) => a.orden - b.orden).map(({ par }) => par);
  if (buscar.length === 0) return parejas(gustan.slice(0, 8)).slice(0, BUSQUEDAS);
  return [
    ...buscar.map((etiqueta) => [etiqueta]),
    ...parejas(buscar).slice(0, 4),
    ...gustan.slice(0, 3).map((etiqueta) => [buscar[0], etiqueta]),
  ].slice(0, BUSQUEDAS);
}

/** Del que más encaja al que menos: Gustos, Ajuste si lo hay, y reseñas. */
export function ordenar<F extends Ficha>(fichas: F[], gustos: Gustos, { buscar }: Pedido): F[] {
  const encaje = (ficha: F) => principales(ficha).reduce((suma, etiqueta, i) => suma + (gustos.get(etiqueta) ?? 0) * pesoPorPosicion(i), 0);
  const mayor = Math.max(1, ...fichas.map(encaje));
  const pide = buscar.reduce((suma, _, i) => suma + pesoPorPosicion(i * 2), 0) || 1;
  const nota = (ficha: F) => {
    const { positivas, total } = ficha.resenas ?? { positivas: 0, total: 0 };
    // Con pocas reseñas, el porcentaje se acerca a uno normalito.
    const calidad = ((positivas / 100) * total + 0.6 * 30) / (total + 30);
    const pedido = buscar.reduce((suma, etiqueta, i) => suma + (ficha.etiquetas.includes(etiqueta) ? pesoPorPosicion(i * 2) : 0), 0) / pide;
    return ((buscar.length > 0 ? 0.5 : 1) * (encaje(ficha) / mayor) + 1.5 * pedido) * calidad ** 2;
  };
  return fichas.map((ficha) => ({ ficha, nota: nota(ficha) })).sort((a, b) => b.nota - a.nota).map(({ ficha }) => ficha);
}

/** Lo que el Ajuste pide evitar no llega a la IA: si no, a veces lo elige igual. Es preferible dar menos juegos. */
const encaja = (ficha: Ficha, { evitar }: Pedido) => !ficha.etiquetas.slice(0, 8).some((etiqueta) => evitar.includes(etiqueta));

/** Primero los que no se han recomendado hace poco. Los demás solo completan si quedan muy pocos. */
function sinRepetir<F extends Ficha>(fichas: F[], recientes: Set<number>): F[] {
  const nuevos = fichas.filter(({ id }) => !recientes.has(id)).slice(0, POR_SECCION);
  return nuevos.length >= MINIMO ? nuevos : [...nuevos, ...fichas.filter(({ id }) => recientes.has(id)).slice(0, MINIMO - nuevos.length)];
}

type Disponible<F> = { fichas: F[]; gustos: Gustos; pedido: Pedido; descartados: Set<number>; recientes: Set<number> };

/** Juegos de la Biblioteca Sin jugar o Apenas probados. */
export function candidatosQueTiene<F extends Ficha>(juegos: Juego[], { fichas, gustos, pedido, descartados, recientes }: Disponible<F>): F[] {
  const pendientes = new Set(juegos.filter(({ id, minutos }) => estadoDeJuego(minutos) !== "jugado" && !descartados.has(id)).map(({ id }) => id));
  return sinRepetir(ordenar(fichas.filter((ficha) => pendientes.has(ficha.id) && encaja(ficha, pedido)), gustos, pedido), recientes);
}

/** Juegos del Catálogo que no están en la Biblioteca y tienen suficientes reseñas. */
export function candidatosPorDescubrir<F extends Ficha>(juegos: Juego[], { fichas, gustos, pedido, descartados, recientes }: Disponible<F>): F[] {
  const tiene = new Set(juegos.map(({ id }) => id));
  const unicos = new Map(fichas.map((ficha) => [ficha.id, ficha]));
  const sirven = [...unicos.values()].filter((ficha) =>
    !tiene.has(ficha.id) && !descartados.has(ficha.id) && (ficha.resenas?.total ?? 0) >= RESENAS_MINIMAS && encaja(ficha, pedido));
  return sinRepetir(ordenar(sirven, gustos, pedido), recientes);
}
