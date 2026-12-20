// @vitest-environment node
import { beforeEach, expect, test, vi } from "vitest";
import { borrarCopia, guardarCopia, leerCopia } from "@/datos/bibliotecas";
import { leerBiblioteca, type Juego } from "./biblioteca";
import { buscarBiblioteca } from "./copia";

vi.mock("@/datos/bibliotecas", () => ({ leerCopia: vi.fn(), guardarCopia: vi.fn(), borrarCopia: vi.fn() }));
vi.mock("./biblioteca", () => ({ leerBiblioteca: vi.fn(), leerNombre: vi.fn() }));

const ID = "76561197960435530";
const HORA = 3_600_000;
const viejos: Juego[] = [{ id: 1, nombre: "Antes", minutos: 1, enlace: "e", imagen: { normal: "n" } }];
const nuevos: Juego[] = [{ ...viejos[0], nombre: "Ahora" }];
const copia = (horas: number, caducada = false) =>
  vi.mocked(leerCopia).mockResolvedValue({ estado: "guardada", juegos: viejos, leida: Date.now() - horas * HORA, caducada });
const steam = vi.mocked(leerBiblioteca);

beforeEach(() => {
  vi.resetAllMocks();
  steam.mockResolvedValue({ estado: "lista", juegos: nuevos, completa: true });
  vi.mocked(guardarCopia).mockResolvedValue(true);
});

test("con una copia de hoy no pregunta a Steam", async () => {
  copia(23);
  expect(await buscarBiblioteca(ID)).toMatchObject({ estado: "lista", juegos: viejos, duracion: "minutos" });
  expect(steam).not.toHaveBeenCalled();
});

test.each([["pasadas 24 horas", 25, false], ["si el jugador la actualiza", 1, true]])("%s, la lee otra vez y la guarda", async (_caso, horas, caducada) => {
  copia(horas, caducada);
  expect(await buscarBiblioteca(ID)).toMatchObject({ juegos: nuevos, duracion: "minutos" });
  expect(guardarCopia).toHaveBeenCalledWith(ID, nuevos, expect.any(Number));
});

test("si Steam no responde, enseña la última copia con su fecha", async () => {
  copia(72);
  steam.mockResolvedValue({ estado: "sin-respuesta" });
  const { leida, ...resto } = await buscarBiblioteca(ID);
  expect(resto).toMatchObject({ estado: "lista", juegos: viejos, antigua: true, duracion: "segundos" });
  expect(Date.now() - leida).toBeGreaterThanOrEqual(72 * HORA);
});

test("si ocultó sus juegos, borra la copia y no la enseña", async () => {
  copia(25);
  steam.mockResolvedValue({ estado: "privada" });
  expect(await buscarBiblioteca(ID)).toMatchObject({ estado: "privada" });
  expect(borrarCopia).toHaveBeenCalledWith(ID);
});

test("una lectura incompleta no reemplaza la copia buena", async () => {
  copia(25);
  steam.mockResolvedValue({ estado: "lista", juegos: nuevos, completa: false });
  expect(await buscarBiblioteca(ID)).toMatchObject({ completa: false, duracion: "segundos" });
  expect(guardarCopia).not.toHaveBeenCalled();
});

test("sin base de datos, la recuerda en memoria todo el día", async () => {
  vi.mocked(leerCopia).mockResolvedValue({ estado: "sin-respuesta" });
  expect(await buscarBiblioteca(ID)).toMatchObject({ juegos: nuevos, duracion: "dia" });
  expect(guardarCopia).not.toHaveBeenCalled();
});
