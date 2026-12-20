import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { Cuenta } from "@/componentes/Cuenta/Cuenta";
import { leerHistorial } from "@/datos/consultas";
import { consultasQueQuedan } from "@/datos/uso";
import { ruta } from "@/idiomas/idiomas";
import { leerIdioma, leerTextos } from "@/idiomas/servidor";
import { textoDeLectura } from "@/juegos/textos";
import { Marco } from "@/pantallas/Marco/Marco";
import { EsperaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/EsperaDeBiblioteca";
import { Recomendaciones } from "@/pantallas/Recomendaciones/Recomendaciones";
import { VistaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/VistaDeBiblioteca";
import { textoDeAyuda } from "@/recomendador/mensajes";
import { presentar } from "@/recomendador/presentar";
import { leerSesion } from "@/sesion/sesion";
import { bibliotecaGuardada, nombreGuardado } from "@/steam/copia";
import { actualizarBiblioteca, descartarJuego, pedirRecomendaciones, salir } from "./acciones";
import { BorrarDatos } from "./BorrarDatos";
import { BotonDeAccion } from "./BotonDeAccion";
import estilos from "./biblioteca.module.css";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await leerTextos()).biblioteca.titulo, robots: { index: false } });

/** Una Consulta puede tardar casi un minuto. Vale también para las acciones de esta página. */
export const maxDuration = 60;

export default function PaginaDeBiblioteca() {
  return <Suspense fallback={<EsperaDeBiblioteca />}><BibliotecaDelJugador /></Suspense>;
}

async function BibliotecaDelJugador() {
  const [steamId, idioma, { biblioteca: t, inicio }] = await Promise.all([leerSesion(), leerIdioma(), leerTextos()]);
  if (!steamId) redirect(ruta("inicio", idioma));
  const [nombre, biblioteca, historial, quedan] = await Promise.all([
    nombreGuardado(steamId), bibliotecaGuardada(steamId), leerHistorial(steamId), consultasQueQuedan(steamId),
  ]);
  const pie = <PieDeSesion nombre={nombre ?? t.cuentaSinNombre} />;

  switch (biblioteca.estado) {
    case "lista": {
      const ultima = historial?.consultas[0];
      return (
        <VistaDeBiblioteca
          pagina="biblioteca"
          juegos={biblioteca.juegos}
          pie={pie}
          detalle={<><p>{textoDeLectura(biblioteca.leida, idioma)}</p><Releer>{t.actualizar}</Releer></>}
          aviso={biblioteca.antigua ? (
            <Aviso tipo="informa">{t.copiaAntigua}</Aviso>
          ) : !biblioteca.completa && (
            <Aviso tipo="informa">{t.incompleta}</Aviso>
          )}
          final={<BorrarDatos />}
        >
          <h1 className="oculto">{t.encabezado}</h1>
          <Recomendaciones
            iniciales={historial && ultima && presentar(ultima.recomendaciones, { juegos: biblioteca.juegos, descartados: historial.descartados, fecha: ultima.fecha, idioma })}
            ayuda={textoDeAyuda(quedan, idioma)}
            agotado={quedan === 0}
            pedir={pedirRecomendaciones.bind(null, idioma)}
            descartar={descartarJuego.bind(null, idioma)}
            enEspera={biblioteca.juegos.slice(0, 16).map(({ id, nombre, imagen }) => ({ id, nombre, imagen }))}
          />
        </VistaDeBiblioteca>
      );
    }
    case "privada":
      return (
        <SinJuegos pie={pie} extra={<EnlaceBoton href="https://steamcommunity.com/my/edit/settings" variante="borde" nuevaPestana>{t.abrirPrivacidad}</EnlaceBoton>}>
          <Aviso tipo="bloquea" accion={<Releer>{t.reintentar}</Releer>}>
            {t.privada}
          </Aviso>
        </SinJuegos>
      );
    case "vacia":
      return (
        <SinJuegos pie={pie} extra={<EnlaceBoton href={ruta("ejemplo", idioma)} variante="borde">{inicio.verEjemplo}</EnlaceBoton>}>
          <Aviso tipo="informa" accion={<Releer>{t.reintentar}</Releer>}>
            {t.vacia}
          </Aviso>
        </SinJuegos>
      );
    case "sin-respuesta":
      return (
        <SinJuegos pie={pie}>
          <Aviso tipo="bloquea" accion={<Releer>{t.reintentar}</Releer>}>{t.sinRespuesta}</Aviso>
        </SinJuegos>
      );
  }
}

async function PieDeSesion({ nombre }: { nombre: string }) {
  const [idioma, { biblioteca: t }] = await Promise.all([leerIdioma(), leerTextos()]);
  return (
    <div className={estilos.sesion}>
      <div className={estilos.conNombre}><Cuenta nombre={nombre} /></div>
      <div className={estilos.conInicial}><Cuenta nombre={nombre} soloInicial /></div>
      <form action={salir.bind(null, idioma)}><BotonIcono type="submit" icono="salir" nombre={t.salir} /></form>
    </div>
  );
}

async function SinJuegos({ pie, extra, children }: { pie: ReactNode; extra?: ReactNode; children: ReactNode }) {
  const t = (await leerTextos()).biblioteca;
  return (
    <Marco pagina="biblioteca" pie={pie}>
      <h1 className={estilos.titulo}>{t.titulo}</h1>
      <div className={estilos.aviso}>{children}{extra}</div>
      <BorrarDatos />
    </Marco>
  );
}

async function Releer({ children }: { children: string }) {
  const [idioma, { biblioteca: t }] = await Promise.all([leerIdioma(), leerTextos()]);
  return <form action={actualizarBiblioteca.bind(null, idioma)}><BotonDeAccion trabajando={t.releyendo}>{children}</BotonDeAccion></form>;
}
