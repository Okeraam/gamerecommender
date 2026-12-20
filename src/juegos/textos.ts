import type { Idioma } from "@/idiomas/idiomas";
import { textosDe } from "@/idiomas/textos";

export function textoDeLectura(leida: number, idioma: Idioma, ahora = Date.now()): string {
  const t = textosDe(idioma).biblioteca;
  const horas = Math.floor((ahora - leida) / 3_600_000);
  if (horas < 1) return t.haceMenosDeUnaHora;
  return horas >= 48 ? t.haceDias(Math.floor(horas / 24)) : t.haceHoras(horas);
}
