// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { direccionDeEntrada, verificarEntrada } from "./entrada";

const VUELTA = new URL("http://localhost:3000/entrar/vuelta?estado=abc");
const ID = "76561197960435530";
const steam = vi.fn<typeof fetch>();

beforeEach(() => vi.stubGlobal("fetch", steam));
afterEach(() => { vi.unstubAllGlobals(); steam.mockReset(); });

const responder = (texto: string, status = 200) => steam.mockResolvedValue(new Response(texto, { status }));
const AUTENTICA = "ns:http://specs.openid.net/auth/2.0\nis_valid:true\n";

function respuesta(cambios: Record<string, string> = {}) {
  return new URLSearchParams({
    estado: "abc",
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "id_res",
    "openid.op_endpoint": "https://steamcommunity.com/openid/login",
    "openid.claimed_id": `https://steamcommunity.com/openid/id/${ID}`,
    "openid.identity": `https://steamcommunity.com/openid/id/${ID}`,
    "openid.return_to": VUELTA.href,
    "openid.response_nonce": "2026-12-17T00:00:00Zabc",
    "openid.assoc_handle": "1234567890",
    "openid.signed": "signed,op_endpoint,claimed_id,identity,return_to,response_nonce,assoc_handle",
    "openid.sig": "firma=",
    ...cambios,
  });
}

test("manda a Steam con la dirección de vuelta", () => {
  const direccion = direccionDeEntrada(VUELTA);
  expect(direccion.origin + direccion.pathname).toBe("https://steamcommunity.com/openid/login");
  expect(direccion.searchParams.get("openid.mode")).toBe("checkid_setup");
  expect(direccion.searchParams.get("openid.return_to")).toBe(VUELTA.href);
  expect(direccion.searchParams.get("openid.realm")).toBe("http://localhost:3000");
});

test("devuelve el SteamID si Steam confirma la respuesta", async () => {
  responder(AUTENTICA);
  expect(await verificarEntrada(respuesta(), VUELTA)).toBe(ID);
  const [direccion, opciones] = steam.mock.calls[0];
  expect(String(direccion)).toBe("https://steamcommunity.com/openid/login");
  const enviado = opciones!.body as URLSearchParams;
  expect(enviado.get("openid.mode")).toBe("check_authentication");
  expect(enviado.get("openid.sig")).toBe("firma=");
  expect(enviado.has("estado")).toBe(false);
});

test("rechaza la respuesta si Steam no la reconoce", async () => {
  responder("ns:http://specs.openid.net/auth/2.0\nis_valid:false\n");
  expect(await verificarEntrada(respuesta(), VUELTA)).toBeNull();
});

test("no se deja engañar por un «is_valid:true» dentro de otra línea", async () => {
  responder("error:is_valid:true\nis_valid:false\n");
  expect(await verificarEntrada(respuesta(), VUELTA)).toBeNull();
});

// Nada de esto debe llegar siquiera a preguntarse a Steam.
test.each([
  ["el jugador canceló", { "openid.mode": "cancel" }],
  ["la firma Steam otro servidor", { "openid.op_endpoint": "https://falso.example/openid/login" }],
  ["la respuesta era para otra página", { "openid.return_to": "https://otra.example/entrar/vuelta?estado=abc" }],
  ["la respuesta era para otro intento", { "openid.return_to": "http://localhost:3000/entrar/vuelta?estado=otro" }],
  ["la cuenta no es de Steam", { "openid.claimed_id": `https://falso.example/openid/id/${ID}`, "openid.identity": `https://falso.example/openid/id/${ID}` }],
  ["hay texto extra tras el SteamID", { "openid.claimed_id": `https://steamcommunity.com/openid/id/${ID}/x`, "openid.identity": `https://steamcommunity.com/openid/id/${ID}/x` }],
  ["las dos identidades no coinciden", { "openid.identity": "https://steamcommunity.com/openid/id/76561197960287930" }],
  ["el SteamID no está firmado", { "openid.signed": "signed,op_endpoint,identity,return_to,response_nonce,assoc_handle" }],
])("rechaza la respuesta si %s", async (_motivo, cambios) => {
  responder(AUTENTICA);
  expect(await verificarEntrada(respuesta(cambios), VUELTA)).toBeNull();
  expect(steam).not.toHaveBeenCalled();
});

test("rechaza un dato repetido, porque no se sabe cuál firmó Steam", async () => {
  responder(AUTENTICA);
  const parametros = respuesta();
  parametros.append("openid.claimed_id", "https://steamcommunity.com/openid/id/76561197960287930");
  expect(await verificarEntrada(parametros, VUELTA)).toBeNull();
  expect(steam).not.toHaveBeenCalled();
});

test("si Steam falla, avisa en vez de rechazar", async () => {
  responder("", 503);
  await expect(verificarEntrada(respuesta(), VUELTA)).rejects.toThrow("503");
});
