import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { paginaEnSteam, portadaHabitual } from "@/juegos/imagenes";
import { VistaDeBiblioteca } from "./VistaDeBiblioteca";

const juegos = ([[1, "Hades", 600], [2, "Ábaco", 30], [3, "Marvel's Spider-Man", 0], [4, "Celeste", 0]] as const)
  .map(([id, nombre, minutos]) => ({ id, nombre, minutos, enlace: paginaEnSteam(id), imagen: portadaHabitual(id) }));
const llevar = vi.fn();

beforeEach(() => {
  llevar.mockReset();
  Element.prototype.scrollIntoView = llevar;
  render(<VistaDeBiblioteca pagina="ejemplo" titulo="h1" juegos={juegos} pie={null} />);
});

const aLaVista = () => screen.queryAllByRole("link", { name: /abre Steam/ }).map((enlace) => juegos.find((j) => j.enlace === enlace.getAttribute("href"))?.nombre);
const filtro = (nombre: RegExp) => screen.getByRole("button", { name: nombre });
const titulo = () => screen.getByRole("heading", { level: 1 }).textContent;

test("muestra todos los juegos y cuántos hay de cada estado", () => {
  expect(aLaVista()).toEqual(["Hades", "Ábaco", "Marvel's Spider-Man", "Celeste"]);
  expect(filtro(/^Todos/).textContent).toContain("4");
  expect(filtro(/^Jugado/).textContent).toContain("1");
  expect(filtro(/^Apenas probado/).textContent).toContain("1");
  expect(filtro(/^Sin jugar/).textContent).toContain("2");
  expect(titulo()).toBe("Biblioteca 4");
});

test("el filtro y el buscador se combinan, y el total y el aviso los acompañan", async () => {
  await userEvent.click(filtro(/^Sin jugar/));
  expect(aLaVista()).toEqual(["Marvel's Spider-Man", "Celeste"]);
  expect(filtro(/^Sin jugar/).getAttribute("aria-pressed")).toBe("true");
  await userEvent.type(screen.getByRole("searchbox"), "marvels");
  expect(aLaVista()).toEqual(["Marvel's Spider-Man"]);
  expect(screen.getByRole("status").textContent).toBe("1 juego");
  expect(titulo()).toBe("Biblioteca 1");
});

test("si nada coincide, dice cómo seguir", async () => {
  await userEvent.type(screen.getByRole("searchbox"), "zelda");
  expect(aLaVista()).toEqual([]);
  expect(screen.getByText(/Ningún juego coincide/)).toBeTruthy();
});

test("al filtrar desde más abajo, vuelve al principio de la Biblioteca", async () => {
  await userEvent.click(filtro(/^Jugado/));
  expect(llevar).not.toHaveBeenCalled();
  const medir = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: -900 } as DOMRect);
  await userEvent.click(filtro(/^Todos/));
  medir.mockRestore();
  expect(llevar).toHaveBeenCalledOnce();
});
