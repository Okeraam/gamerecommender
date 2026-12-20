import { expect, test } from "vitest";
import type { Juego } from "@/steam/biblioteca";
import { calcularGustos, candidatosPorDescubrir, candidatosQueTiene, combinaciones, ordenar } from "./candidatos";

const [ROL, TERROR, CALMA, COMUN] = [1, 2, 3, 4];
const juego = (id: number, minutos: number): Juego => ({ id, nombre: `J${id}`, minutos, enlace: "e", imagen: { normal: "n" } });
const ficha = (id: number, etiquetas: number[], total = 1000, positivas = 90) => ({ id, etiquetas, resenas: { positivas, total } });
const porId = (fichas: ReturnType<typeof ficha>[]) => new Map(fichas.map((f) => [f.id, f]));
const SIN_PEDIDO = { buscar: [], evitar: [] };
const ids = (lista: { id: number }[]) => lista.map(({ id }) => id);
const base = { gustos: new Map([[ROL, 10]]), pedido: SIN_PEDIDO, descartados: new Set<number>(), recientes: new Set<number>() };

test("los Gustos salen de lo Jugado, y lo que tiene casi todo pesa menos", () => {
  const juegos = [juego(1, 6000), juego(2, 119), juego(3, 0), juego(4, 0)];
  const fichas = porId([ficha(1, [COMUN, ROL]), ficha(2, [COMUN, TERROR]), ficha(3, [COMUN]), ficha(4, [COMUN])]);
  expect([...calcularGustos(juegos, fichas).keys()]).toEqual([ROL, COMUN]);
});

test("un juego con muchísimas horas no tapa a los demás", () => {
  const juegos = [juego(1, 120_000), juego(2, 1_200), juego(3, 1_200), juego(4, 1_200), juego(5, 1_200)];
  const fichas = porId([ficha(1, [ROL]), ...[2, 3, 4, 5].map((id) => ficha(id, [TERROR]))]);
  expect([...calcularGustos(juegos, fichas).keys()]).toEqual([ROL, TERROR]);
  const [rol, terror] = [...calcularGustos(juegos, fichas).values()];
  expect(rol / terror).toBeLessThan(2);
});

test("el Ajuste pesa más que los Gustos", () => {
  const fichas = [ficha(1, [ROL]), ficha(2, [TERROR]), ficha(3, [ROL, CALMA])];
  expect(ids(ordenar(fichas, base.gustos, { buscar: [CALMA], evitar: [] }))[0]).toBe(3);
  expect(ids(ordenar(fichas, base.gustos, { buscar: [TERROR], evitar: [] }))[0]).toBe(2);
});

test("lo que el Ajuste pide evitar no llega a la IA, aunque queden pocos", () => {
  const pedido = { buscar: [CALMA], evitar: [TERROR] };
  const fichas = [ficha(1, [ROL, TERROR]), ficha(2, [ROL])];
  expect(ids(candidatosQueTiene([juego(1, 0), juego(2, 0)], { ...base, pedido, fichas }))).toEqual([2]);
  expect(ids(candidatosPorDescubrir([], { ...base, pedido, fichas }))).toEqual([2]);
});

test("busca por parejas de Gustos o, con Ajuste, primero por lo que pide", () => {
  const gustos = new Map([[ROL, 3], [TERROR, 2], [CALMA, 1]]);
  expect(combinaciones(gustos, SIN_PEDIDO)).toEqual([[ROL, TERROR], [ROL, CALMA], [TERROR, CALMA]]);
  expect(combinaciones(gustos, { buscar: [CALMA], evitar: [TERROR] })).toEqual([[CALMA], [CALMA, ROL]]);
});

test("de la Biblioteca solo salen los Sin jugar y Apenas probados que no estén Descartados", () => {
  const juegos = [juego(1, 0), juego(2, 119), juego(3, 120), juego(4, 0)];
  const fichas = [1, 2, 3, 4].map((id) => ficha(id, [ROL]));
  expect(ids(candidatosQueTiene(juegos, { ...base, descartados: new Set([4]), fichas })).sort()).toEqual([1, 2]);
});

test("por descubrir no salen los que ya tiene, los Descartados, los repetidos ni los poco conocidos", () => {
  const fichas = [ficha(1, [ROL]), ficha(2, [ROL]), ficha(3, [ROL], 199), ficha(4, [ROL]), ficha(4, [ROL])];
  expect(ids(candidatosPorDescubrir([juego(1, 0)], { ...base, descartados: new Set([2]), fichas }))).toEqual([4]);
});

test("lo recomendado hace poco solo vuelve si quedan muy pocos", () => {
  const juegos = Array.from({ length: 14 }, (_, i) => juego(i + 1, 0));
  const fichas = juegos.map(({ id }) => ficha(id, [ROL]));
  expect(ids(candidatosQueTiene(juegos, { ...base, fichas, recientes: new Set([1, 2]) }))).not.toContain(1);
  const pocos = ids(candidatosQueTiene(juegos, { ...base, fichas, recientes: new Set([1, 2, 3, 4, 5, 6]) }));
  expect(pocos).toHaveLength(10);
  expect(pocos.slice(0, 8)).toEqual([7, 8, 9, 10, 11, 12, 13, 14]);
});
