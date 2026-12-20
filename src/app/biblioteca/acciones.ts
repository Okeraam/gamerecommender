"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { caducarCopia } from "@/datos/bibliotecas";
import { guardarDescartado } from "@/datos/consultas";
import { borrarJugador } from "@/datos/jugadores";
import { consultasQueQuedan } from "@/datos/uso";
import type { Respuesta } from "@/juegos/recomendacion";
import { textoDeAyuda, textoDeFallo } from "@/recomendador/mensajes";
import { recomendar } from "@/recomendador/recomendar";
import { cerrarSesion, leerSesion } from "@/sesion/sesion";
import { bibliotecaGuardada, etiquetaDe } from "@/steam/copia";

const UN_MINUTO = 60_000;

/** Vuelve a leer la Biblioteca en Steam, como mucho una vez por minuto si ya se tiene. */
export async function actualizarBiblioteca(): Promise<void> {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  const { estado, leida } = await bibliotecaGuardada(steamId);
  if (estado === "lista" && Date.now() - leida < UN_MINUTO) return;
  await caducarCopia(steamId);
  updateTag(etiquetaDe(steamId));
}

/** Una Consulta, con o sin Ajuste. Lo que llega del navegador no es de fiar: se comprueba aquí. */
export async function pedirRecomendaciones(ajuste: string): Promise<Respuesta> {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  const biblioteca = await bibliotecaGuardada(steamId);
  if (biblioteca.estado !== "lista") return { estado: "fallo", mensaje: "Ahora no se puede leer tu biblioteca. Recarga la página para ver qué pasa." };
  const texto = typeof ajuste === "string" ? ajuste.replace(/\s+/g, " ").trim().slice(0, 200) : "";
  const resultado = await recomendar(steamId, biblioteca.juegos, texto);
  const quedan = await consultasQueQuedan(steamId);
  const ahora = Date.now();
  const comun = { ayuda: textoDeAyuda(quedan, ahora), agotado: quedan === 0 };
  if (resultado.estado === "lista") return { ...comun, ...resultado };
  return { ...comun, estado: "fallo", mensaje: textoDeFallo(resultado.estado, ahora) };
}

/** "No me interesa": no se le vuelve a recomendar. Devuelve si se pudo guardar. */
export async function descartarJuego(id: number): Promise<boolean> {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  return Number.isSafeInteger(id) && id > 0 && guardarDescartado(steamId, id);
}

/** Borra todo lo del jugador y cierra su sesión. Si no se puede, devuelve qué decirle. */
export async function borrarDatos(): Promise<string | null> {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  if (!(await borrarJugador(steamId))) return "No se pudieron borrar tus datos. Siguen guardados. Vuelve a intentarlo en unos minutos.";
  updateTag(etiquetaDe(steamId));
  await cerrarSesion();
  redirect("/?datos=borrados");
}

export async function salir(): Promise<void> {
  await cerrarSesion();
  redirect("/");
}
