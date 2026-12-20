import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ProveedorDeIdioma } from "@/idiomas/contexto";
import { BotonSteam } from "./BotonSteam";

test("muestra la imagen oficial sin procesar, con su descripción en español", () => {
  render(<BotonSteam />);
  const enlace = screen.getByRole("link", { name: "Entrar con Steam. Este sitio no está asociado con Valve Corp." });
  expect(enlace.getAttribute("href")).toBe("/entrar");
  const imagen = enlace.querySelector("img")!;
  expect(imagen.getAttribute("src")).toBe("/steam-entrar.png");
  expect([imagen.width, imagen.height]).toEqual([180, 35]);
});

test("en inglés, pide volver en inglés", () => {
  render(<ProveedorDeIdioma idioma="en"><BotonSteam /></ProveedorDeIdioma>);
  expect(screen.getByRole("link", { name: /^Sign in through Steam/ }).getAttribute("href")).toBe("/entrar?idioma=en");
});
