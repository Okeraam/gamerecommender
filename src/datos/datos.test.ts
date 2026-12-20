// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import type { Juego } from "@/steam/biblioteca";
import { borrarCopia, caducarCopia, guardarCopia, leerCopia } from "./bibliotecas";
import type { GruposGuardados } from "@/recomendador/presentar";
import { guardarConsulta, guardarDescartado, leerHistorial } from "./consultas";
import { anotarGasto, apartarConsulta, borrarUsoAnterior, consultasQueQuedan, devolverConsulta, marcarAgotada, type Apartada } from "./uso";
import { borrarAusentes, borrarJugador, registrarEntrada, sigueRegistrado } from "./jugadores";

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
  vi.stubEnv("SESION_CLAVE", "una-clave-de-prueba-de-32-caracteres");
  await base.exec("delete from jugadores; delete from uso_de_ia");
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
  expect(await leerHistorial(ID)).toBeNull();
  expect(await guardarDescartado(ID, 1)).toBe(false);
  expect(await consultasQueQuedan(ID)).toBeNull();
  expect(await apartarConsulta(ID, 1)).toEqual({ estado: "sin-respuesta" });
  expect(await borrarAusentes()).toBe(false);
  expect(await borrarUsoAnterior()).toBe(false);
});

const grupos = (id: number): GruposGuardados => ({ tienes: [{ id, nombre: "«ñ» '", motivo: "m", imagen: { normal: "n" }, avisos: [] }], descubrir: [] });
const apartar = async (steamId = ID, reserva = 100) => (await apartarConsulta(steamId, reserva)) as Apartada;
const gastado = async () => (await base.query<{ neuronas: number }>("select neuronas from uso_de_ia where quien = 'total'")).rows[0].neuronas;

test("conserva las 10 últimas Consultas y los Descartados, y los borra con el jugador", async () => {
  await registrarEntrada(ID);
  await registrarEntrada(OTRO);
  await guardarConsulta(OTRO, "", grupos(99));
  for (let i = 1; i <= 12; i++) {
    await guardarConsulta(ID, "algo corto", grupos(i));
    // El reloj de PGlite va por milisegundos: sin esta pausa, dos pueden tener la misma fecha.
    await new Promise((seguir) => setTimeout(seguir, 3));
  }
  await guardarDescartado(ID, 620);
  await guardarDescartado(ID, 620);
  const historial = await leerHistorial(ID);
  expect(historial?.consultas.map(({ recomendaciones }) => recomendaciones.tienes[0].id)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
  expect(await contar("consultas")).toBe(11);
  expect(historial?.consultas[0].recomendaciones).toEqual(grupos(12));
  expect(historial?.descartados).toEqual(new Set([620]));
  await borrarJugador(ID);
  expect([await contar("consultas"), await contar("descartados")]).toEqual([1, 0]);
});

test("cada jugador tiene 5 Consultas al día, y borrar sus datos no le da más", async () => {
  await registrarEntrada(ID);
  expect(await consultasQueQuedan(ID)).toBe(5);
  for (const quedan of [4, 3, 2, 1, 0]) expect(await apartar()).toMatchObject({ estado: "apartada", quedan });
  expect(await apartarConsulta(ID, 100)).toEqual({ estado: "limite" });
  await borrarJugador(ID);
  await registrarEntrada(ID);
  expect(await consultasQueQuedan(ID)).toBe(0);
  expect((await apartar(OTRO)).estado).toBe("apartada");
  expect(JSON.stringify((await base.query("select * from uso_de_ia")).rows)).not.toContain(ID);
});

test("lo que falla no gasta la Consulta, pero no se puede repetir sin fin", async () => {
  for (let i = 0; i < 15; i++) {
    const apartada = await apartar();
    expect(apartada.estado).toBe("apartada");
    await devolverConsulta(apartada);
  }
  expect(await apartarConsulta(ID, 100)).toEqual({ estado: "limite" });
  expect(await consultasQueQuedan(ID)).toBe(0);
});

test("al llegar al total del día nadie puede pedir, y no le cuenta a quien lo intentó", async () => {
  const primera = await apartar(ID, 250);
  await anotarGasto(primera, 94.2);
  expect(await gastado()).toBe(95);
  expect(await apartarConsulta(OTRO, 9_406)).toEqual({ estado: "agotada" });
  expect(await consultasQueQuedan(OTRO)).toBe(5);
  expect(await gastado()).toBe(95);
  await marcarAgotada(primera);
  expect(await apartarConsulta(OTRO, 1)).toEqual({ estado: "agotada" });
});

test("al día siguiente se empieza de cero y se borra lo anterior", async () => {
  for (let i = 0; i < 5; i++) await apartar();
  await base.exec("update uso_de_ia set dia = dia - 1");
  expect(await consultasQueQuedan(ID)).toBe(5);
  expect(await apartar()).toMatchObject({ quedan: 4 });
  expect(await contar("uso_de_ia")).toBe(2);
});

test("la limpieza diaria borra el uso de ayer y conserva el de hoy", async () => {
  await apartar();
  await base.exec("update uso_de_ia set dia = dia - 1");
  await apartar(OTRO);
  await base.exec("insert into uso_de_ia (dia, quien) values ((now() at time zone 'utc')::date - 1, 'ayer')");
  expect(await borrarUsoAnterior()).toBe(true);
  expect(await contar("uso_de_ia")).toBe(2);
  expect(await consultasQueQuedan(OTRO)).toBe(4);
});
