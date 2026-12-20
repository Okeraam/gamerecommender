import { expect, test } from "vitest";
import { textoDeLectura, textoDeTotal } from "./textos";

const HORA = 3_600_000;

test("concuerda el total de juegos", () => {
  expect(textoDeTotal(1)).toBe("1 juego");
  expect(textoDeTotal(1500)).toBe("1,500 juegos");
});

test("dice hace cuánto se leyó la Biblioteca", () => {
  expect(textoDeLectura(0, HORA - 1)).toBe("Actualizada hace menos de una hora");
  expect(textoDeLectura(0, HORA)).toBe("Actualizada hace 1 hora");
  expect(textoDeLectura(0, 23.9 * HORA)).toBe("Actualizada hace 23 horas");
  expect(textoDeLectura(0, 47 * HORA)).toBe("Actualizada hace 47 horas");
  expect(textoDeLectura(0, 71 * HORA)).toBe("Actualizada hace 2 días");
});
