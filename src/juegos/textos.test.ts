import { expect, test } from "vitest";
import { textosDe } from "@/idiomas/textos";
import { textoDeLectura } from "./textos";

const HORA = 3_600_000;

test("concuerda el total de juegos", () => {
  expect(textosDe("es").biblioteca.total(1)).toBe("1 juego");
  expect(textosDe("es").biblioteca.total(1500)).toBe("1,500 juegos");
  expect([1, 1500].map(textosDe("en").biblioteca.total)).toEqual(["1 game", "1,500 games"]);
});

test("dice hace cuánto se leyó la Biblioteca", () => {
  expect(textoDeLectura(0, "es", HORA - 1)).toBe("Actualizada hace menos de una hora");
  expect(textoDeLectura(0, "es", HORA)).toBe("Actualizada hace 1 hora");
  expect(textoDeLectura(0, "es", 23.9 * HORA)).toBe("Actualizada hace 23 horas");
  expect(textoDeLectura(0, "es", 47 * HORA)).toBe("Actualizada hace 47 horas");
  expect(textoDeLectura(0, "es", 71 * HORA)).toBe("Actualizada hace 2 días");
  expect([0.5, 1, 23, 71].map((horas) => textoDeLectura(0, "en", horas * HORA))).toEqual(
    ["Updated less than an hour ago", "Updated 1 hour ago", "Updated 23 hours ago", "Updated 2 days ago"],
  );
});
