import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { BotonSteam } from "./BotonSteam";

test("muestra la imagen oficial sin procesar, con su descripción en español", () => {
  render(<BotonSteam href="/entrar" />);
  const enlace = screen.getByRole("link", { name: "Entrar con Steam. Este sitio no está asociado con Valve Corp." });
  expect(enlace.getAttribute("href")).toBe("/entrar");
  const imagen = enlace.querySelector("img")!;
  expect(imagen.getAttribute("src")).toBe("/steam-entrar.png");
  expect([imagen.width, imagen.height]).toEqual([180, 35]);
});
