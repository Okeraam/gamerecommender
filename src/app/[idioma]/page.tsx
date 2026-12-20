import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonSteam } from "@/componentes/BotonSteam/BotonSteam";
import { CambioDeIdioma } from "@/componentes/CambioDeIdioma/CambioDeIdioma";
import { Portada } from "@/componentes/Portada/Portada";
import { ruta } from "@/idiomas/idiomas";
import { leerIdioma, leerTextos, metadatosDe } from "@/idiomas/servidor";
import { BIBLIOTECA_DE_EJEMPLO } from "@/juegos/ejemplo";
import { estadoDeJuego } from "@/juegos/estado";
import { leerSesion } from "@/sesion/sesion";
import estilos from "./inicio.module.css";

export const generateMetadata = async () => metadatosDe("inicio", { descripcion: (await leerTextos()).descripcion });

export default async function Bienvenida({ searchParams }: PageProps<"/[idioma]">) {
  const [idioma, { inicio: t }] = await Promise.all([leerIdioma(), leerTextos()]);
  return (
    <main className={estilos.pagina}>
      {/* Una biblioteca entera, de lo más jugado a lo que espera en gris */}
      <div className={estilos.muro} aria-hidden="true">
        {BIBLIOTECA_DE_EJEMPLO.map(({ id, nombre, minutos, imagen }, i) => (
          <Portada key={id} nombre={nombre} imagen={imagen} estado={estadoDeJuego(minutos)} ancho="(max-width: 860px) 25vw, 11vw" inmediata={i < 8} />
        ))}
      </div>
      <div className={estilos.cabecera}>
        <p className={estilos.marca}>Game Recommender</p>
        <CambioDeIdioma pagina="inicio" />
      </div>
      <div className={estilos.texto}>
        <h1>{t.titular}</h1>
        <p className={estilos.motivo}>{t.explicacion}</p>
        <Suspense fallback={<Acciones><BotonSteam /></Acciones>}>
          <Entrada searchParams={searchParams} />
        </Suspense>
      </div>
      <p className={estilos.legal}>{t.legal} <Link href={ruta("privacidad", idioma)}>{t.queDatosGuarda}</Link></p>
    </main>
  );
}

async function Acciones({ children }: { children: ReactNode }) {
  const [idioma, { inicio: t }] = await Promise.all([leerIdioma(), leerTextos()]);
  return <div className={estilos.acciones}>{children}<EnlaceBoton href={ruta("ejemplo", idioma)} variante="texto">{t.verEjemplo}</EnlaceBoton></div>;
}

async function Entrada({ searchParams }: Pick<PageProps<"/[idioma]">, "searchParams">) {
  const [idioma, { inicio: t }] = await Promise.all([leerIdioma(), leerTextos()]);
  if (await leerSesion()) return <Acciones><EnlaceBoton href={ruta("biblioteca", idioma)}>{t.verBiblioteca}</EnlaceBoton></Acciones>;
  const { entrada, datos } = await searchParams;
  const fallo = entrada === "rechazada" ? t.rechazada : entrada === "sin-respuesta" ? t.sinRespuesta : undefined;
  return (
    <>
      {fallo && <div className={estilos.aviso}><Aviso tipo="bloquea">{fallo}</Aviso></div>}
      {datos === "borrados" && <div className={estilos.aviso}><Aviso tipo="informa">{t.datosBorrados}</Aviso></div>}
      <Acciones><BotonSteam /></Acciones>
    </>
  );
}
