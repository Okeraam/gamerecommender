import type { NextRequest } from "next/server";
import { borrarAusentes } from "@/datos/jugadores";
import { borrarUsoAnterior } from "@/datos/uso";

/**
 * Vercel la llama una vez al día, según vercel.json. Borra lo que ya no hay que guardar y,
 * de paso, mantiene activa la base de datos: Supabase pausa las gratuitas tras una semana sin uso.
 */
export async function GET(peticion: NextRequest) {
  const clave = process.env.CRON_SECRET;
  if (!clave || peticion.headers.get("authorization") !== `Bearer ${clave}`) {
    return new Response("No autorizado", { status: 401 });
  }
  const hechas = [await borrarAusentes(), await borrarUsoAnterior()];
  return hechas.every(Boolean) ? new Response("Hecho") : new Response("La base de datos no respondió", { status: 503 });
}
