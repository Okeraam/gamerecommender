import "server-only";
import { guardarConsulta, leerHistorial } from "@/datos/consultas";
import { anotarGasto, apartarConsulta, devolverConsulta, marcarAgotada, type Apartada } from "@/datos/uso";
import type { Idioma } from "@/idiomas/idiomas";
import { estadoDeJuego } from "@/juegos/estado";
import type { Grupos } from "@/juegos/recomendacion";
import type { Juego } from "@/steam/biblioteca";
import { buscarPorEtiquetas, leerEtiquetas, leerFichas, type Ficha } from "@/steam/catalogo";
import { calcularGustos, candidatosPorDescubrir, candidatosQueTiene, combinaciones, type Pedido } from "./candidatos";
import { IaAgotada } from "./cloudflare";
import { describir, elegir, interpretar, type Contexto } from "./ia";
import { guardar, presentar } from "./presentar";

/** Lo más que puede gastar una Consulta: interpretar, elegir y repetir la elección. */
const RESERVA = 250;
/** Con menos juegos Jugados no se conocen los Gustos: hace falta un Ajuste. */
const JUGADOS_MINIMOS = 3;
/** Tiempo para todo. Vercel corta a los 60 segundos. */
const PLAZO = 52_000;
const PARA_REINTENTAR = 15_000;
const PARA_ELEGIR = 35_000;

export type Fallo = "pocos-gustos" | "ajuste-sin-sentido" | "limite" | "agotada" | "sin-candidatos" | "sin-respuesta";
export type Resultado = { estado: "lista"; grupos: Grupos } | { estado: Fallo };

/** Una Consulta completa, con los Motivos en ese idioma. No lanza: dice qué pasó. Si falla, no gasta el límite diario. */
export async function recomendar(steamId: string, juegos: Juego[], ajuste: string, idioma: Idioma): Promise<Resultado> {
  const jugados = juegos.filter(({ minutos }) => estadoDeJuego(minutos) === "jugado");
  if (!ajuste && jugados.length < JUGADOS_MINIMOS) return { estado: "pocos-gustos" };

  const apartada = await apartarConsulta(steamId, RESERVA);
  if (apartada.estado !== "apartada") return apartada;
  const gasto = { neuronas: 0 };
  let resultado: Resultado;
  try {
    resultado = await consultar(steamId, juegos, jugados, ajuste, idioma, gasto);
  } catch (error) {
    resultado = { estado: error instanceof IaAgotada ? "agotada" : "sin-respuesta" };
    if (!(error instanceof IaAgotada)) console.error("No se pudieron preparar las Recomendaciones:", error);
  }
  await cerrar(apartada, resultado, gasto.neuronas);
  return resultado;
}

async function cerrar(apartada: Apartada, { estado }: Resultado, neuronas: number): Promise<void> {
  await Promise.all([
    estado === "agotada" ? marcarAgotada(apartada) : anotarGasto(apartada, neuronas),
    estado !== "lista" && devolverConsulta(apartada),
  ]);
}

async function consultar(steamId: string, juegos: Juego[], jugados: Juego[], ajuste: string, idioma: Idioma, gasto: { neuronas: number }): Promise<Resultado> {
  const limite = Date.now() + PLAZO;
  const [historial, nombres, fichas] = await Promise.all([leerHistorial(steamId), leerEtiquetas(idioma), leerFichas(juegos.map(({ id }) => id), idioma)]);
  if (!historial) return { estado: "sin-respuesta" };

  let pedido: Pedido = { buscar: [], evitar: [] };
  if (ajuste) {
    const leido = await interpretar(ajuste, nombres);
    gasto.neuronas += leido.gasto;
    if (!leido.pedido) return { estado: "sin-respuesta" };
    pedido = leido.pedido;
    if (pedido.buscar.length + pedido.evitar.length === 0) return { estado: "ajuste-sin-sentido" };
  }

  const gustos = calcularGustos(juegos, fichas);
  const busquedas = await Promise.allSettled(combinaciones(gustos, pedido).map((etiquetas) => buscarPorEtiquetas(etiquetas, idioma)));
  const encontrados = busquedas.flatMap((busqueda) => (busqueda.status === "fulfilled" ? busqueda.value : []));
  for (const busqueda of busquedas) if (busqueda.status === "rejected") console.error("Falló una búsqueda en el Catálogo:", busqueda.reason);

  const { descartados, consultas } = historial;
  const recientes = new Set(consultas.flatMap(({ recomendaciones: { tienes, descubrir } }) => [...tienes, ...descubrir]).map(({ id }) => id));
  const comun = { gustos, pedido, descartados, recientes };
  const tienes = candidatosQueTiene(juegos, { ...comun, fichas: [...fichas.values()] });
  const descubrir = candidatosPorDescubrir(juegos, { ...comun, fichas: encontrados });
  if (tienes.length + descubrir.length === 0) return { estado: "sin-candidatos" };

  const minutos = new Map(juegos.map((juego) => [juego.id, juego.minutos]));
  const horas = (id: number) => Math.round((minutos.get(id) ?? 0) / 6) / 10;
  const enTexto = (etiquetas: number[], cuantas: number) => etiquetas.map((id) => nombres.get(id)).filter((texto) => texto !== undefined).slice(0, cuantas);
  const contexto: Contexto = {
    ajuste,
    gustos: enTexto([...gustos.keys()], 15),
    masJugados: jugados.slice(0, 25).map(({ id, nombre }) => ({ nombre, horas: Math.floor(horas(id)), etiquetas: enTexto(fichas.get(id)?.etiquetas ?? [], 5) })),
    tienes: tienes.map((ficha) => ({ ...describir(ficha, nombres), horas: horas(ficha.id) })),
    descubrir: descubrir.map((ficha) => describir(ficha, nombres)),
  };

  let eleccion = await elegir(contexto, idioma, Math.min(PARA_ELEGIR, Math.max(1_000, limite - Date.now())));
  gasto.neuronas += eleccion.gasto;
  // Que una sección venga vacía puede ser correcto: quizá nada encajaba con el Ajuste.
  const vacia = () => eleccion.elegidos.tienes.length + eleccion.elegidos.descubrir.length === 0;
  if (vacia() && limite - Date.now() > PARA_REINTENTAR) {
    eleccion = await elegir(contexto, idioma, limite - Date.now());
    gasto.neuronas += eleccion.gasto;
  }
  if (vacia()) return { estado: "sin-respuesta" };

  const guardados = guardar(eleccion.elegidos, new Map<number, Ficha>([...encontrados, ...fichas.values()].map((ficha) => [ficha.id, ficha])), idioma);
  await guardarConsulta(steamId, ajuste, guardados);
  const ahora = Date.now();
  return { estado: "lista", grupos: presentar(guardados, { juegos, descartados, fecha: ahora, ahora, idioma }) };
}
