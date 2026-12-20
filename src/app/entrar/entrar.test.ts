// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";
import { abrirSesion } from "@/sesion/sesion";
import { verificarEntrada } from "@/steam/entrada";
import { GET as empezar } from "./route";
import { GET as volver } from "./vuelta/route";

vi.mock("@/sesion/sesion", () => ({ abrirSesion: vi.fn() }));
vi.mock("@/steam/entrada", async (original) => ({ ...(await original<typeof import("@/steam/entrada")>()), verificarEntrada: vi.fn() }));
const verificar = vi.mocked(verificarEntrada);
const ID = "76561197960435530";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SITIO_URL", "http://localhost:3000");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const vuelta = (consulta: string, cookie?: string, servidor = "http://localhost:3000") =>
  volver(new NextRequest(`${servidor}/entrar/vuelta?${consulta}`, { headers: cookie ? { cookie: `entrada=${cookie}` } : {} }));
const empezarEn = (consulta = "") => empezar(new NextRequest(`http://localhost:3000/entrar${consulta}`));
const destino = (respuesta: Response) => respuesta.headers.get("location");

test("manda a Steam y guarda en el navegador el mismo código que va en la vuelta", async () => {
  const respuesta = await empezarEn();
  const direccion = new URL(destino(respuesta)!);
  const estado = new URL(direccion.searchParams.get("openid.return_to")!).searchParams.get("estado");
  expect(direccion.host).toBe("steamcommunity.com");
  expect(respuesta.cookies.get("entrada")).toMatchObject({ value: estado, httpOnly: true, path: "/entrar" });
});

test("abre la sesión y lleva a la Biblioteca", async () => {
  verificar.mockResolvedValue(ID);
  const respuesta = await vuelta("estado=abc&openid.mode=id_res", "abc");
  expect(abrirSesion).toHaveBeenCalledWith(ID);
  expect(destino(respuesta)).toBe("http://localhost:3000/biblioteca");
});

test.each([["sin código en el navegador", undefined], ["con el código de otro intento", "otro"]])("no abre la sesión %s", async (_caso, cookie) => {
  verificar.mockResolvedValue(ID);
  const respuesta = await vuelta("estado=abc&openid.mode=id_res", cookie);
  expect(verificar).not.toHaveBeenCalled();
  expect(abrirSesion).not.toHaveBeenCalled();
  expect(destino(respuesta)).toBe("http://localhost:3000/?entrada=rechazada");
});

test("comprueba la vuelta con la dirección configurada, no con la que diga la petición", async () => {
  verificar.mockResolvedValue(null);
  const respuesta = await vuelta("estado=abc&openid.mode=id_res", "abc", "https://falso.example");
  expect(verificar.mock.calls[0][1].href).toBe("http://localhost:3000/entrar/vuelta?estado=abc");
  expect(destino(respuesta)).toBe("http://localhost:3000/?entrada=rechazada");
});

test("quien entra desde la página en inglés vuelve a ella", async () => {
  const direccion = new URL(destino(await empezarEn("?idioma=en"))!);
  expect(new URL(direccion.searchParams.get("openid.return_to")!).searchParams.get("idioma")).toBe("en");
  verificar.mockResolvedValue(ID);
  expect(destino(await vuelta("estado=abc&idioma=en&openid.mode=id_res", "abc"))).toBe("http://localhost:3000/en/library");
  expect(verificar.mock.calls[0][1].href).toBe("http://localhost:3000/entrar/vuelta?estado=abc&idioma=en");
  expect(destino(await vuelta("estado=abc&idioma=en&openid.mode=id_res", "otro"))).toBe("http://localhost:3000/en?entrada=rechazada");
  expect(destino(await vuelta("estado=abc&idioma=//malo.example&openid.mode=cancel", "abc"))).toBe("http://localhost:3000/");
});

test("cancelar en Steam no es un error", async () => {
  expect(destino(await vuelta("estado=abc&openid.mode=cancel", "abc"))).toBe("http://localhost:3000/");
});

test("si Steam no responde, lo distingue de un rechazo", async () => {
  verificar.mockRejectedValue(new Error("503"));
  expect(destino(await vuelta("estado=abc&openid.mode=id_res", "abc"))).toBe("http://localhost:3000/?entrada=sin-respuesta");
  expect(abrirSesion).not.toHaveBeenCalled();
});
