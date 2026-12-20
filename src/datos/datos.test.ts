// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import type { Juego } from "@/steam/biblioteca";
import { borrarCopia, caducarCopia, guardarCopia, leerCopia } from "./bibliotecas";
import { borrarJugador, registrarEntrada, sigueRegistrado } from "./jugadores";

// Un Postgres de verdad, en memoria, con los mismos archivos que se aplican en Supabase.
const base = new PGlite();
const estado = vi.hoisted(() => ({ caida: false }));
vi.mock("./base", () => ({
  consultar: async (texto: string, valores: unknown[] = []) => {
    if (estado.caida) throw new Error("en pausa");
    return (await base.query(texto, valores)).rows;
  },
}));

const ID = "76561197960435530";
const OTRO = "76561197960435531";
const JUEGOS: Juego[] = [{ id: 620, nombre: "Portal 2 «ñ» '", minutos: 720, enlace: "https://e", imagen: { normal: "n" } }];
const contar = async (tabla: string) => (await base.query<{ n: number }>(`select count(*)::int n from ${tabla}`)).rows[0].n;

beforeAll(async () => {
  for (const archivo of readdirSync("base-de-datos").sort()) await base.exec(readFileSync(`base-de-datos/${archivo}`, "utf8"));
}, 60_000);
afterAll(() => base.close());
beforeEach(async () => {
  estado.caida = false;
  vi.spyOn(console, "error").mockImplementation(() => {});
  await base.exec("delete from jugadores");
});

test("todas las tablas están cerradas a la API pública de Supabase", async () => {
  const { rows } = await base.query("select relname from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace and not relrowsecurity");
  expect(rows).toEqual([]);
});

test("reconoce a quien vuelve a entrar y distingue a los demás", async () => {
  const jugador = await registrarEntrada(ID);
  expect(await registrarEntrada(ID)).toBe(jugador);
  expect(await registrarEntrada(OTRO)).not.toBe(jugador);
  expect(await contar("jugadores")).toBe(2);
  expect(await sigueRegistrado(ID, jugador)).toBe("si");
  expect(await sigueRegistrado(OTRO, jugador)).toBe("no");
  expect(await sigueRegistrado(ID, null)).toBe("no");
});

test("al borrar los datos no queda nada, y las sesiones anteriores no valen aunque vuelva a entrar", async () => {
  const antes = await registrarEntrada(ID);
  await registrarEntrada(OTRO);
  await guardarCopia(ID, JUEGOS, Date.now());
  expect(await borrarJugador(ID)).toBe(true);
  expect([await contar("jugadores"), await contar("cuentas"), await contar("bibliotecas")]).toEqual([1, 1, 0]);
  const despues = await registrarEntrada(ID);
  expect(await sigueRegistrado(ID, antes)).toBe("no");
  expect(await sigueRegistrado(ID, despues)).toBe("si");
});

test("al entrar alguien, se borra a quien lleva 12 meses sin entrar", async () => {
  await registrarEntrada(ID);
  await registrarEntrada(OTRO);
  await base.query("update jugadores set ultima_entrada = now() - interval '13 months' where id in (select jugador from cuentas where identificador = $1)", [ID]);
  await registrarEntrada(OTRO);
  expect(await contar("jugadores")).toBe(1);
});

test("guarda la copia entera, la reemplaza y la marca para leerla otra vez", async () => {
  await registrarEntrada(ID);
  expect(await leerCopia(ID)).toEqual({ estado: "ninguna" });
  await guardarCopia(ID, [], 1_000);
  await caducarCopia(ID);
  expect(await leerCopia(ID)).toMatchObject({ estado: "guardada", caducada: true });
  await guardarCopia(ID, JUEGOS, 1_790_000_000_123);
  expect(await leerCopia(ID)).toEqual({ estado: "guardada", juegos: JUEGOS, leida: 1_790_000_000_123, caducada: false });
  expect(await leerCopia(OTRO)).toEqual({ estado: "ninguna" });
  await borrarCopia(ID);
  expect(await leerCopia(ID)).toEqual({ estado: "ninguna" });
});

test("no guarda la copia de quien ya borró sus datos", async () => {
  await guardarCopia(ID, JUEGOS, Date.now());
  expect(await contar("bibliotecas")).toBe(0);
});

test("si la base de datos no responde, lo dice sin romper la página", async () => {
  estado.caida = true;
  expect(await registrarEntrada(ID)).toBeNull();
  expect(await sigueRegistrado(ID, null)).toBe("sin-respuesta");
  expect(await leerCopia(ID)).toEqual({ estado: "sin-respuesta" });
  expect(await guardarCopia(ID, JUEGOS, Date.now())).toBe(false);
  expect(await borrarJugador(ID)).toBe(false);
});
