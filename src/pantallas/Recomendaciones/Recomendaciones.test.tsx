import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { paginaEnSteam, portadaHabitual } from "@/juegos/imagenes";
import type { Recomendacion } from "@/juegos/recomendacion";
import { Recomendaciones } from "./Recomendaciones";

const juego = (id: number, nombre: string): Recomendacion => ({
  id, nombre, motivo: `Motivo de ${nombre}`, datos: ["Sin jugar"], enlace: paginaEnSteam(id), imagen: portadaHabitual(id),
});
const grupos = { tienes: [juego(1, "Uno"), juego(2, "Dos"), juego(3, "Tres")], descubrir: [juego(4, "Cuatro")] };
const pedir = vi.fn();

beforeEach(() => {
  pedir.mockReset();
  // Como si la persona hubiera pedido reducir movimiento: el desfile queda quieto.
  vi.stubGlobal("matchMedia", (consulta: string) => ({ matches: consulta.includes("reduce") }));
  render(<Recomendaciones iniciales={grupos} ayuda="Ayuda" pedir={pedir} enEspera={[juego(9, "Nueve")]} />);
});

const titulo = () => screen.getByRole("heading", { level: 2 }).textContent;
const boton = (nombre: string) => screen.getByRole<HTMLButtonElement>("button", { name: nombre });

test("elegir una portada cambia el juego destacado y lo anuncia", async () => {
  expect(titulo()).toBe("Uno");
  await userEvent.click(boton("Dos, 2 de 3"));
  expect(titulo()).toBe("Dos");
  expect(screen.getByRole("link", { name: /Abrir en Steam/ }).getAttribute("href")).toBe(paginaEnSteam(2));
  expect(boton("Dos, 2 de 3").getAttribute("aria-current")).toBe("true");
  expect(screen.getByRole("status").textContent).toBe("Dos, 2 de 3");
});

test("en los extremos, el foco pasa a la otra flecha en lugar de perderse", async () => {
  expect(boton("Juego anterior").disabled).toBe(true);
  await userEvent.click(boton("Juego siguiente"));
  expect(document.activeElement).toBe(boton("Juego siguiente"));
  await userEvent.keyboard("{Enter}");
  expect(titulo()).toBe("Tres");
  expect(boton("Juego siguiente").disabled).toBe(true);
  expect(document.activeElement).toBe(boton("Juego anterior"));
});

test("cambiar de sección empieza por su primer juego", async () => {
  await userEvent.click(boton("Dos, 2 de 3"));
  await userEvent.click(boton("Por descubrir"));
  expect(titulo()).toBe("Cuatro");
  await userEvent.click(boton("Ya lo tienes"));
  expect(titulo()).toBe("Uno");
});

test("«No me interesa» quita el juego y muestra otro, sin perder el foco", async () => {
  await userEvent.click(boton("Tres, 3 de 3"));
  await userEvent.click(boton("No me interesa"));
  expect(titulo()).toBe("Dos");
  expect(boton("Dos, 2 de 2").getAttribute("aria-current")).toBe("true");
  expect(document.activeElement).toBe(boton("No me interesa"));
  expect(screen.getByRole("status").textContent).toBe("Quitaste Tres. Quedan 2");
});

test("al quitar el último, dice cómo seguir", async () => {
  await userEvent.click(boton("Por descubrir"));
  await userEvent.click(boton("No me interesa"));
  expect(titulo()).toBe("Aquí ya no queda nada");
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2 }));
});

test("pide con el ajuste escrito, no se repite mientras busca y muestra lo nuevo", async () => {
  pedir.mockResolvedValue({ tienes: [juego(7, "Siete")], descubrir: [] });
  await userEvent.type(screen.getByRole("textbox"), "  terror  {Enter}");
  expect(pedir).toHaveBeenCalledWith("terror");
  expect(titulo()).toBe("Buscando tu próximo juego");
  await userEvent.click(boton("Buscando"));
  expect(pedir).toHaveBeenCalledOnce();
  await waitFor(() => expect(titulo()).toBe("Siete"), { timeout: 3000 });
  expect(screen.getByRole("status").textContent).toBe("Listo: 1 recomendación");
});
