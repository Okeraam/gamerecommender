import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { ProveedorDeIdioma } from "@/idiomas/contexto";
import { paginaEnSteam, portadaHabitual } from "@/juegos/imagenes";
import type { Recomendacion } from "@/juegos/recomendacion";
import { Recomendaciones } from "./Recomendaciones";

const juego = (id: number, nombre: string): Recomendacion => ({
  id, nombre, motivo: `Motivo de ${nombre}`, datos: ["Sin jugar"], enlace: paginaEnSteam(id), imagen: portadaHabitual(id),
});
const grupos = { tienes: [juego(1, "Uno"), juego(2, "Dos"), juego(3, "Tres")], descubrir: [juego(4, "Cuatro")] };
const pedir = vi.fn();
const descartar = vi.fn();
const enEspera = [juego(9, "Nueve")];

beforeEach(() => {
  pedir.mockReset();
  // Como si la persona hubiera pedido reducir movimiento: el desfile queda quieto.
  vi.stubGlobal("matchMedia", (consulta: string) => ({ matches: consulta.includes("reduce") }));
  descartar.mockReset().mockResolvedValue(true);
  render(<Recomendaciones iniciales={grupos} ayuda="Ayuda" pedir={pedir} descartar={descartar} enEspera={enEspera} />);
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
  expect(descartar).toHaveBeenCalledWith(3);
});

test("al quitar el último, dice cómo seguir", async () => {
  await userEvent.click(boton("Por descubrir"));
  await userEvent.click(boton("No me interesa"));
  expect(titulo()).toBe("Aquí ya no queda nada");
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2 }));
});

test("pide con el ajuste escrito, no se repite mientras busca y muestra lo nuevo", async () => {
  pedir.mockResolvedValue({ estado: "lista", grupos: { tienes: [juego(7, "Siete")], descubrir: [] } });
  await userEvent.type(screen.getByRole("textbox"), "  terror  {Enter}");
  expect(pedir).toHaveBeenCalledWith("terror");
  expect(titulo()).toBe("Buscando tu próximo juego");
  await userEvent.click(boton("Buscando"));
  expect(pedir).toHaveBeenCalledOnce();
  await waitFor(() => expect(titulo()).toBe("Siete"), { timeout: 3000 });
  expect(screen.getByRole("status").textContent).toBe("Listo: 1 recomendación");
});

test("si falla, lo dice junto al campo, conserva lo anterior y deja volver a pedir", async () => {
  pedir.mockResolvedValueOnce({ estado: "fallo", mensaje: "No entendí eso.", ayuda: "Te quedan 4" }).mockRejectedValueOnce(new Error("sin red"));
  await userEvent.type(screen.getByRole("textbox"), "asdf{Enter}");
  await screen.findByText("No entendí eso.");
  expect(titulo()).toBe("Uno");
  expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("asdf");
  await userEvent.click(boton("Recomendar"));
  await screen.findByText(/Revisa tu conexión/);
  expect(boton("Recomendar").getAttribute("aria-disabled")).toBeNull();
});

test("si una sección viene vacía, enseña la otra; sin más consultas, cierra el formulario sin perder el foco", async () => {
  pedir.mockResolvedValue({ estado: "lista", grupos: { tienes: [], descubrir: [juego(8, "Ocho")] }, ayuda: "Ya usaste tus consultas", agotado: true });
  await userEvent.click(boton("Recomendar"));
  await waitFor(() => expect(titulo()).toBe("Ocho"), { timeout: 3000 });
  expect(boton("Recomendar").disabled).toBe(true);
  expect(screen.getByText("Ya usaste tus consultas")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("heading", { level: 2 }));
});

test("si no se pudo guardar un «No me interesa», lo dice", async () => {
  descartar.mockResolvedValue(false);
  await userEvent.click(boton("No me interesa"));
  await screen.findByText(/No se pudo guardar que Uno no te interesa/);
});

test("en inglés, dice en qué idioma está el Motivo que se pidió en español", () => {
  cleanup();
  const escrito = { tienes: [{ ...juego(1, "Uno"), idioma: "es" as const }], descubrir: [] };
  render(<ProveedorDeIdioma idioma="en"><Recomendaciones iniciales={escrito} ayuda="Help" pedir={pedir} enEspera={enEspera} /></ProveedorDeIdioma>);
  expect(screen.getByRole("region", { name: "Recommendations" })).toBeTruthy();
  expect(boton("Uno, 1 of 1")).toBeTruthy();
  expect(boton("Not interested")).toBeTruthy();
  expect(screen.getByText("Motivo de Uno").getAttribute("lang")).toBe("es");
});

test("la primera vez solo está el formulario, hasta que se pide", async () => {
  cleanup();
  render(<Recomendaciones ayuda="Ayuda" pedir={pedir} enEspera={enEspera} />);
  expect(screen.queryByRole("region", { name: "Recomendaciones" })).toBeNull();
  pedir.mockResolvedValue({ estado: "lista", grupos });
  await userEvent.click(boton("Recomendar"));
  await waitFor(() => expect(titulo()).toBe("Uno"), { timeout: 3000 });
});
