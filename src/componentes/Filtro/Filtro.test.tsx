import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Filtro } from "./Filtro";

test("separa el nombre del total y dice si está elegido", () => {
  render(<><Filtro nombre="Sin jugar" total={15} parte={.5} muestra={[]} elegido /><Filtro nombre="Jugado" total={1204} parte={.5} muestra={[]} elegido={false} /></>);
  expect(screen.getByRole("button", { name: "Sin jugar 15" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Jugado 1,204" }).getAttribute("aria-pressed")).toBe("false");
});
