"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { cerrarSesion, leerSesion } from "@/sesion/sesion";
import { bibliotecaGuardada, etiquetaDe } from "@/steam/copia";

const UN_MINUTO = 60_000;

/** Vuelve a leer la Biblioteca en Steam, como mucho una vez por minuto si ya se tiene. */
export async function actualizarBiblioteca(): Promise<void> {
  const steamId = await leerSesion();
  if (!steamId) redirect("/");
  const { estado, leida } = await bibliotecaGuardada(steamId);
  if (estado === "lista" && Date.now() - leida < UN_MINUTO) return;
  updateTag(etiquetaDe(steamId));
}

export async function salir(): Promise<void> {
  await cerrarSesion();
  redirect("/");
}
