import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { borrarDatos } from "./acciones";
import { BorrarDatos } from "./BorrarDatos";

vi.mock("./acciones", () => ({ borrarDatos: vi.fn() }));

beforeEach(() => {
  vi.mocked(borrarDatos).mockReset();
  // jsdom no abre ventanas.
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

test("no borra nada sin confirmar", async () => {
  render(<BorrarDatos />);
  await userEvent.click(screen.getByRole("button", { name: "Borrar mis datos" }));
  expect(screen.getByRole("dialog", { name: "¿Borrar tus datos?" })).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(borrarDatos).not.toHaveBeenCalled();
});

test("si no se pudo borrar, lo dice en la misma ventana", async () => {
  vi.mocked(borrarDatos).mockResolvedValue("No se pudieron borrar tus datos.");
  render(<BorrarDatos />);
  await userEvent.click(screen.getByRole("button", { name: "Borrar mis datos" }));
  await userEvent.click(screen.getAllByRole("button", { name: "Borrar mis datos" }).at(-1)!);
  expect((await screen.findByRole("alert")).textContent).toContain("No se pudieron borrar");
  expect(screen.getByRole("dialog")).toBeTruthy();
});
