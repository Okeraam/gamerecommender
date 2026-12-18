// @vitest-environment node
import { beforeEach, expect, test, vi } from "vitest";
import { abrirSesion, cerrarSesion, leerSesion } from "./sesion";

const ID = "76561197960435530";
const galletas = new Map<string, { value: string; opciones?: Record<string, unknown> }>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) => galletas.get(nombre),
    set: (nombre: string, value: string, opciones: Record<string, unknown>) => galletas.set(nombre, { value, opciones }),
    delete: (nombre: string) => galletas.delete(nombre),
  }),
}));

beforeEach(() => { galletas.clear(); vi.unstubAllEnvs(); vi.stubEnv("SESION_CLAVE", "una-clave-de-prueba-de-mas-de-32-caracteres"); });

test("recuerda al jugador hasta que sale", async () => {
  expect(await leerSesion()).toBeNull();
  await abrirSesion(ID);
  expect(await leerSesion()).toBe(ID);
  await cerrarSesion();
  expect(await leerSesion()).toBeNull();
});

test("la cookie va cifrada y fuera del alcance del navegador", async () => {
  await abrirSesion(ID);
  const { value, opciones } = galletas.get("sesion")!;
  expect(value).not.toContain(ID);
  expect(opciones).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
});

test("ignora una cookie manipulada o cifrada con otra clave", async () => {
  await abrirSesion(ID);
  const { value } = galletas.get("sesion")!;
  galletas.set("sesion", { value: value.slice(0, -4) + "AAAA" });
  expect(await leerSesion()).toBeNull();
  galletas.set("sesion", { value });
  vi.stubEnv("SESION_CLAVE", "otra-clave-distinta-de-mas-de-32-caracteres!!");
  expect(await leerSesion()).toBeNull();
});

test("exige una clave larga", async () => {
  vi.stubEnv("SESION_CLAVE", "corta");
  await expect(abrirSesion(ID)).rejects.toThrow("SESION_CLAVE");
});
