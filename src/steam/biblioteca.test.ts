// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { leerBiblioteca, leerNombre } from "./biblioteca";

const ID = "76561197960435530";
const CLAVE = "CLAVE-SECRETA";
type Ficha = Record<string, unknown>;
let juegos: () => Response;
let fichas: (ids: number[]) => Response;
const steam = vi.fn<typeof fetch>();

const json = (datos: unknown, status = 200) => new Response(JSON.stringify(datos), { status });
const tengo = (...lista: { appid: number; name?: string; playtime_forever?: number }[]) => () =>
  json({ response: { game_count: lista.length, games: lista.map((j) => ({ playtime_forever: 0, ...j })) } });
const ficha = (id: number, extra: Ficha = {}): Ficha => ({
  id, appid: id, success: 1, name: `Juego ${id}`, type: 0,
  assets: { asset_url_format: `steam/apps/${id}/\${FILENAME}?t=1`, library_capsule: "hash/library_capsule.jpg", library_capsule_2x: "hash/library_capsule_2x.jpg" }, ...extra,
});
const idsPedidos = (url: URL) => (JSON.parse(url.searchParams.get("input_json")!).ids as { appid: number }[]).map((i) => i.appid);

beforeEach(() => {
  vi.stubEnv("STEAM_API_KEY", CLAVE);
  vi.spyOn(console, "error").mockImplementation(() => {});
  juegos = tengo();
  fichas = (ids) => json({ response: { store_items: ids.map((id) => ficha(id)) } });
  steam.mockImplementation(async (direccion) => {
    const url = new URL(String(direccion));
    return url.pathname.includes("GetOwnedGames") ? juegos() : fichas(idsPedidos(url));
  });
  vi.stubGlobal("fetch", steam);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); steam.mockReset(); });

test("junta lo jugado con la portada, y ordena por horas y luego por nombre", async () => {
  juegos = tengo({ appid: 1, name: "Zelda" }, { appid: 2, name: "Hades", playtime_forever: 90 }, { appid: 3, name: "Ábaco" });
  const biblioteca = await leerBiblioteca(ID);
  expect(biblioteca).toMatchObject({ estado: "lista", completa: true });
  if (biblioteca.estado !== "lista") throw new Error();
  expect(biblioteca.juegos.map((j) => j.nombre)).toEqual(["Hades", "Ábaco", "Zelda"]);
  expect(biblioteca.juegos[0]).toEqual({
    id: 2, nombre: "Hades", minutos: 90, enlace: "https://store.steampowered.com/app/2",
    imagen: {
      normal: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2/hash/library_capsule.jpg?t=1",
      grande: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2/hash/library_capsule_2x.jpg?t=1",
    },
  });
});

test("pide también los juegos gratuitos y los que Steam esconde por defecto", async () => {
  await leerBiblioteca(ID);
  const url = new URL(String(steam.mock.calls[0][0]));
  expect(Object.fromEntries(url.searchParams)).toMatchObject({ steamid: ID, include_appinfo: "true", include_played_free_games: "true", skip_unvetted_apps: "false" });
});

test("la clave va en la cabecera, nunca en la dirección, y solo donde hace falta", async () => {
  juegos = tengo({ appid: 1, name: "Uno" });
  await leerBiblioteca(ID);
  const llamadas = steam.mock.calls.map(([url, opciones]) => ({ url: String(url), clave: new Headers(opciones?.headers).get("x-webapi-key") }));
  expect(llamadas.some((l) => l.url.includes(CLAVE))).toBe(false);
  expect(llamadas.map((l) => l.clave)).toEqual([CLAVE, null]);
});

test("quita programas y bandas sonoras, pero conserva los juegos retirados de la tienda", async () => {
  juegos = tengo({ appid: 1, name: "Juego" }, { appid: 2, name: "Programa" }, { appid: 3, name: "Banda sonora" }, { appid: 4, name: "Retirado" });
  fichas = () => json({ response: { store_items: [ficha(1), ficha(2, { type: 6 }), ficha(3, { type: 11 }), { id: 4, appid: 0, success: 15, name: "" }] } });
  const biblioteca = await leerBiblioteca(ID);
  if (biblioteca.estado !== "lista") throw new Error();
  expect(biblioteca.juegos.map((j) => j.nombre)).toEqual(["Juego", "Retirado"]);
  expect(biblioteca.juegos[1].imagen.normal).toBe("https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4/library_600x900.jpg");
});

test("no inventa la portada grande si la ficha no la tiene", async () => {
  juegos = tengo({ appid: 1, name: "Uno" });
  fichas = () => json({ response: { store_items: [ficha(1, { assets: { asset_url_format: "steam/apps/1/${FILENAME}?t=1", library_capsule: "portrait.png" } })] } });
  const biblioteca = await leerBiblioteca(ID);
  if (biblioteca.estado !== "lista") throw new Error();
  expect(biblioteca.juegos[0].imagen).toEqual({ normal: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1/portrait.png?t=1" });
});

test("pide las fichas de 200 en 200 y no pierde ningún juego", async () => {
  juegos = tengo(...Array.from({ length: 450 }, (_, i) => ({ appid: i + 1, name: `J${i}` })));
  const biblioteca = await leerBiblioteca(ID);
  if (biblioteca.estado !== "lista") throw new Error();
  expect(biblioteca.juegos).toHaveLength(450);
  const tamanos = steam.mock.calls.map(([u]) => new URL(String(u))).filter((u) => u.searchParams.has("input_json")).map((u) => idsPedidos(u).length);
  expect(tamanos).toEqual([200, 200, 50]);
});

test("si fallan las fichas, la Biblioteca sale igual, marcada como incompleta", async () => {
  juegos = tengo({ appid: 1, name: "Uno" });
  fichas = () => json({}, 500);
  expect(await leerBiblioteca(ID)).toMatchObject({ estado: "lista", completa: false, juegos: [{ nombre: "Uno" }] });
});

test("distingue una Biblioteca privada de una vacía", async () => {
  juegos = () => json({ response: {} });
  expect(await leerBiblioteca(ID)).toEqual({ estado: "privada" });
  juegos = () => json({ response: { game_count: 0 } });
  expect(await leerBiblioteca(ID)).toEqual({ estado: "vacia" });
});

test("antes de decir que es privada lo pregunta otra vez, porque Steam a veces falla así", async () => {
  let intentos = 0;
  juegos = () => (++intentos === 1 ? json({ response: {} }) : tengo({ appid: 1, name: "Uno" })());
  expect(await leerBiblioteca(ID)).toMatchObject({ estado: "lista" });
});

test("si Steam no responde, lo dice sin romper la página", async () => {
  juegos = () => json({}, 503);
  expect(await leerBiblioteca(ID)).toEqual({ estado: "sin-respuesta" });
  steam.mockRejectedValue(new TypeError("sin red"));
  expect(await leerBiblioteca(ID)).toEqual({ estado: "sin-respuesta" });
});

test("una clave que falta o no vale es un fallo nuestro, no de Steam", async () => {
  juegos = () => json({}, 401);
  await expect(leerBiblioteca(ID)).rejects.toThrow("STEAM_API_KEY");
  vi.stubEnv("STEAM_API_KEY", "");
  await expect(leerBiblioteca(ID)).rejects.toThrow("STEAM_API_KEY");
});

test("lee el nombre del jugador, y sigue sin él si Steam falla", async () => {
  steam.mockImplementation(async () => json({ response: { players: [{ personaname: "Ana" }] } }));
  expect(await leerNombre(ID)).toBe("Ana");
  steam.mockImplementation(async () => json({}, 500));
  expect(await leerNombre(ID)).toBeNull();
});
