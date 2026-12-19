import { expect, test } from "vitest";
import { coincide, totalesPorEstado } from "./busqueda";

test.each([
  ["", "Hades", true],
  ["  hades ", "Hades", true],
  ["senal", "La señal", true],
  ["ABACO", "Ábaco", true],
  ["witcher hunt", "The Witcher 3: Wild Hunt", true],
  ["marvels spider man", "Marvel's Spider-Man Remastered", true],
  ["tm", "Tom Clancy's The Division™", false],
  ["portal 3", "Portal 2", false],
  ["東方", "東方紅魔郷", true],
])("buscar «%s» en «%s»: %s", (texto, nombre, esperado) => {
  expect(coincide(nombre, texto)).toBe(esperado);
});

test("si solo se escriben signos, los busca tal cual", () => {
  expect(coincide("Portal", "???")).toBe(false);
  expect(coincide("???", "???")).toBe(true);
});

test("cuenta los juegos de cada estado", () => {
  expect(totalesPorEstado([{ minutos: 0 }, { minutos: 0 }, { minutos: 30 }, { minutos: 600 }])).toEqual({ todos: 4, jugado: 1, "apenas-probado": 1, "sin-jugar": 2 });
});
