import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { leerTextos } from "@/idiomas/servidor";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await leerTextos()).noExiste.titulo });

/** Recoge las direcciones que no existen, para decirlo en el idioma de la página. Responde 404 y el navegador pone el contenido. */
export default function Resto() {
  notFound();
}
