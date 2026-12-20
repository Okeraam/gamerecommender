import { expect, test } from "vitest";
import { estadoDeJuego, textoDeTiempo } from "./estado";

test.each([
  [0, "sin-jugar"],
  [1, "apenas-probado"],
  [119, "apenas-probado"],
  [120, "jugado"],
])("con %i minutos, el juego está %s", (minutos, estado) => {
  expect(estadoDeJuego(minutos)).toBe(estado);
});

test.each([
  [0, "Sin jugar"],
  [42, "42 min"],
  [60, "1 h"],
  [108, "1.8 h"],
  [119, "1.9 h"], // no llega a 2 h, así que no puede decir "2 h"
  [120, "2 h"],
  [599, "9.9 h"],
  [1_190, "19 h"],
  [12_840, "214 h"],
  [120_000, "2,000 h"],
])("%i minutos se escriben como %s", (minutos, texto) => {
  expect(textoDeTiempo(minutos, "es")).toBe(texto);
});

test("en inglés también", () => {
  expect([0, 42, 120_000].map((minutos) => textoDeTiempo(minutos, "en"))).toEqual(["Unplayed", "42 min", "2,000 h"]);
});
