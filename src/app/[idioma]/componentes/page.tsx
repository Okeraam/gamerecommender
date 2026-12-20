import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Aviso } from "@/componentes/Aviso/Aviso";
import { Boton } from "@/componentes/Boton/Boton";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { BotonIcono } from "@/componentes/BotonIcono/BotonIcono";
import { BotonSteam } from "@/componentes/BotonSteam/BotonSteam";
import { Buscador } from "@/componentes/Buscador/Buscador";
import { CambioDeIdioma } from "@/componentes/CambioDeIdioma/CambioDeIdioma";
import { Campo } from "@/componentes/Campo/Campo";
import { Cuenta } from "@/componentes/Cuenta/Cuenta";
import { Datos } from "@/componentes/Datos/Datos";
import { Filtro } from "@/componentes/Filtro/Filtro";
import { Icono, type NombreDeIcono } from "@/componentes/Icono/Icono";
import { Pestana } from "@/componentes/Pestana/Pestana";
import { Logo } from "@/componentes/Logo/Logo";
import { PortadaDeBiblioteca } from "@/componentes/Portada/PortadaDeBiblioteca";
import { PortadaDeCarrusel } from "@/componentes/Portada/PortadaDeCarrusel";
import { leerIdioma } from "@/idiomas/servidor";
import { paginaEnSteam, portadaHabitual } from "@/juegos/imagenes";
import estilos from "./componentes.module.css";

export const metadata: Metadata = { title: "Componentes", robots: { index: false } };

const ICONOS: NombreDeIcono[] = ["buscar", "anterior", "siguiente", "cerrar", "actualizar", "borrar", "informar", "error", "salir", "idioma", "pausar", "reanudar"];
const AJUSTE = { nombre: "¿Qué te gustaría jugar?", placeholder: "Algo corto para hoy", ayuda: "Te quedan 4 consultas hoy." };

const deSteam = (id: number) => ({ imagen: portadaHabitual(id), enlace: paginaEnSteam(id) });

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className={estilos.seccion}><h2>{titulo}</h2>{children}</section>;
}
function Fila({ nombre, children }: { nombre: string; children: ReactNode }) {
  return <div className={estilos.fila}><h3>{nombre}</h3><div className={estilos.muestras}>{children}</div></div>;
}
function Muestra({ estado, ancho, children }: { estado: string; ancho?: string; children: ReactNode }) {
  return <div className={estilos.muestra}><div className={ancho}>{children}</div><small>{estado}</small></div>;
}

/** Para quien programa: solo está en español. */
export default async function PaginaDeComponentes() {
  if ((await leerIdioma()) !== "es") notFound();
  return (
    <main className={estilos.pagina}>
      <h1 className={estilos.titulo}>Componentes</h1>
      <p className={estilos.entrada}>Pasa el cursor, mantén pulsado o usa la tecla Tab para ver cómo responde cada pieza.</p>

      <Seccion titulo="Botones">
        <Fila nombre="Principal">
          <Muestra estado="Normal"><Boton>Recomendar</Boton></Muestra>
          <Muestra estado="Trabajando"><Boton trabajando>Buscando</Boton></Muestra>
          <Muestra estado="Desactivado"><Boton disabled>Recomendar</Boton></Muestra>
          <Muestra estado="Enlace"><EnlaceBoton href={deSteam(753640).enlace} nuevaPestana>Abrir en Steam</EnlaceBoton></Muestra>
        </Fila>
        <Fila nombre="Con borde">
          <Muestra estado="Normal"><Boton variante="borde">Cancelar</Boton></Muestra>
          <Muestra estado="Desactivado"><Boton variante="borde" disabled>Cancelar</Boton></Muestra>
        </Fila>
        <Fila nombre="De borrado">
          <Muestra estado="Normal"><Boton variante="borrado"><Icono nombre="borrar" />Borrar mis datos</Boton></Muestra>
          <Muestra estado="Desactivado"><Boton variante="borrado" disabled><Icono nombre="borrar" />Borrar mis datos</Boton></Muestra>
        </Fila>
        <Fila nombre="De texto">
          <Muestra estado="Normal"><Boton variante="texto">No me interesa</Boton></Muestra>
          <Muestra estado="Desactivado"><Boton variante="texto" disabled>No me interesa</Boton></Muestra>
        </Fila>
        <Fila nombre="De icono">
          <Muestra estado="Normal"><BotonIcono icono="siguiente" nombre="Juego siguiente" /></Muestra>
          <Muestra estado="Desactivado"><BotonIcono icono="anterior" nombre="Juego anterior" disabled /></Muestra>
        </Fila>
        <Fila nombre="Entrar con Steam">
          <Muestra estado="Imagen oficial, sin modificar"><BotonSteam /></Muestra>
          <Muestra estado="Logo"><Logo /></Muestra>
          <Muestra estado="Cambio de idioma"><CambioDeIdioma pagina="inicio" /></Muestra>
        </Fila>
      </Seccion>

      <Seccion titulo="Campos">
        <Fila nombre="Ajuste">
          <Muestra estado="Vacío" ancho={estilos.campo}><Campo {...AJUSTE} /></Muestra>
          <Muestra estado="Con error" ancho={estilos.campo}>
            <Campo {...AJUSTE} defaultValue="Algo de terror que dure poco" error="No pude usar ese texto. Escríbelo de otra forma; no gastaste una consulta." />
          </Muestra>
          <Muestra estado="Sin consultas" ancho={estilos.campo}>
            <Campo {...AJUSTE} placeholder="Disponible mañana" ayuda="Ya usaste tus 5 consultas. Vuelve mañana." disabled />
          </Muestra>
          <Muestra estado="Con su botón" ancho={estilos.campo}><Campo {...AJUSTE} accion={<Boton type="submit">Recomendar</Boton>} /></Muestra>
        </Fila>
        <Fila nombre="Buscador">
          <Muestra estado="Vacío" ancho={estilos.buscador}><Buscador nombre="Buscar en tu biblioteca" /></Muestra>
          <Muestra estado="Con texto" ancho={estilos.buscador}><Buscador nombre="Buscar en tu biblioteca" defaultValue="hades" /></Muestra>
        </Fila>
      </Seccion>

      <Seccion titulo="Filtros y pestañas">
        <Fila nombre="Filtro del menú">
          <Muestra estado="Normal" ancho={estilos.filtro}><Filtro nombre="Sin jugar" total={15} parte={.4} muestra={[{ id: 504230, nombre: "Celeste", minutos: 0, imagen: deSteam(504230).imagen }]} elegido={false} /></Muestra>
          <Muestra estado="Elegido" ancho={estilos.filtro}><Filtro nombre="Sin jugar" total={15} parte={.4} muestra={[{ id: 504230, nombre: "Celeste", minutos: 0, imagen: deSteam(504230).imagen }]} elegido /></Muestra>
        </Fila>
        <Fila nombre="Pestaña">
          <Muestra estado="Elegida"><Pestana nombre="Ya lo tienes" elegida /></Muestra>
          <Muestra estado="Normal"><Pestana nombre="Por descubrir" elegida={false} /></Muestra>
        </Fila>
      </Seccion>

      <Seccion titulo="Portadas">
        <Fila nombre="En la Biblioteca">
          <Muestra estado="Sin jugar, en gris" ancho={estilos.portada}><PortadaDeBiblioteca nombre="Celeste" minutos={0} {...deSteam(504230)} /></Muestra>
          <Muestra estado="Apenas probado" ancho={estilos.portada}><PortadaDeBiblioteca nombre="Hollow Knight" minutos={42} {...deSteam(367520)} /></Muestra>
          <Muestra estado="Jugado, a todo color" ancho={estilos.portada}><PortadaDeBiblioteca nombre="Hades" minutos={10_080} {...deSteam(1145360)} /></Muestra>
          <Muestra estado="Portada negra" ancho={estilos.portada}><PortadaDeBiblioteca nombre="Undertale" minutos={1_440} {...deSteam(391540)} /></Muestra>
          <Muestra estado="No cargó" ancho={estilos.portada}>
            <PortadaDeBiblioteca nombre="Stardew Valley" minutos={12_840} imagen={{ normal: "/sin-portada.jpg" }} enlace={deSteam(413150).enlace} />
          </Muestra>
        </Fila>
        <Fila nombre="En el carrusel">
          <Muestra estado="Elegida"><PortadaDeCarrusel nombre="Balatro" imagen={deSteam(2379780).imagen} posicion={1} total={2} elegida /></Muestra>
          <Muestra estado="Normal"><PortadaDeCarrusel nombre="Hades" imagen={deSteam(1145360).imagen} posicion={2} total={2} elegida={false} /></Muestra>
        </Fila>
      </Seccion>

      <Seccion titulo="Datos, avisos y cuenta">
        <Fila nombre="Datos del juego">
          <Muestra estado="Precio, reseñas y aviso de contenido"><Datos datos={["Mex$ 37.99", "Reseñas muy positivas", "Aviso de Steam: contenido para adultos"]} /></Muestra>
        </Fila>
        <Fila nombre="Aviso">
          <Muestra estado="Informa" ancho={estilos.aviso}>
            <Aviso tipo="informa" accion={<Boton variante="texto">Reintentar</Boton>}>Steam no responde. Ves la copia de tu biblioteca del 16 de diciembre.</Aviso>
          </Muestra>
          <Muestra estado="Bloquea" ancho={estilos.aviso}>
            <Aviso tipo="bloquea" accion={<Boton variante="texto">Cómo hacerlo</Boton>}>Tu perfil de Steam es privado. Hazlo público para ver tu biblioteca.</Aviso>
          </Muestra>
        </Fila>
        <Fila nombre="Cuenta">
          <Muestra estado="Con nombre"><Cuenta nombre="Jugador de ejemplo" /></Muestra>
          <Muestra estado="Solo inicial"><Cuenta nombre="Jugador de ejemplo" soloInicial /></Muestra>
        </Fila>
        <Fila nombre="Iconos">
          {ICONOS.map((nombre) => <Muestra key={nombre} estado={nombre}><Icono nombre={nombre} /></Muestra>)}
        </Fila>
      </Seccion>
    </main>
  );
}
