import { Suspense } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonSteam } from "@/componentes/BotonSteam/BotonSteam";
import { leerSesion } from "@/sesion/sesion";
import estilos from "./inicio.module.css";

const FALLOS: Record<string, string> = {
  rechazada: "Steam no confirmó la entrada. Vuelve a intentarlo.",
  "sin-respuesta": "Steam no responde. Espera un momento y vuelve a intentarlo.",
};

/** Provisional: solo permite entrar. La pantalla de bienvenida viene después. */
export default function Inicio({ searchParams }: PageProps<"/">) {
  return (
    <main className={estilos.pagina}>
      <h1>Game Recommender</h1>
      <p>Entra con Steam y mira todos tus juegos.</p>
      <Suspense fallback={<BotonSteam href="/entrar" />}>
        <Entrada searchParams={searchParams} />
      </Suspense>
      <p className={estilos.nota}>Proyecto personal, sin relación con Valve ni con Steam.</p>
    </main>
  );
}

async function Entrada({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  if (await leerSesion()) return <EnlaceBoton href="/biblioteca">Ver mi biblioteca</EnlaceBoton>;
  const { entrada } = await searchParams;
  const fallo = typeof entrada === "string" ? FALLOS[entrada] : undefined;
  return <>{fallo && <Aviso tipo="bloquea">{fallo}</Aviso>}<BotonSteam href="/entrar" /></>;
}
