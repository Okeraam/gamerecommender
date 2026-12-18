import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Buscador } from "./Buscador";

test("tiene nombre, aunque a la vista solo haya un icono y el texto de ejemplo", async () => {
  const escribir = vi.fn();
  render(<Buscador nombre="Buscar en tu biblioteca" onChange={escribir} />);
  const campo = screen.getByRole("searchbox", { name: "Buscar en tu biblioteca" });
  expect(campo.getAttribute("placeholder")).toBe("Buscar en tu biblioteca");
  await userEvent.type(campo, "ha");
  expect(escribir).toHaveBeenCalledTimes(2);
});
