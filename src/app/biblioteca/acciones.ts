"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { caducarCopia } from "@/datos/bibliotecas";
import { borrarJugador } from "@/datos/jugadores";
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
