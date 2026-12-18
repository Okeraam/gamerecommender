import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { BotonIcono } from "./BotonIcono";

test("tiene nombre para lectores de pantalla aunque solo muestre un icono", () => {
  render(<BotonIcono icono="siguiente" nombre="Juego siguiente" />);
  const boton = screen.getByRole("button", { name: "Juego siguiente" });
  expect(boton.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
});
