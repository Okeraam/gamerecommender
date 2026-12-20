"use client";

import { memo, useDeferredValue, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Buscador } from "@/componentes/Buscador/Buscador";
import { Filtro } from "@/componentes/Filtro/Filtro";
import { PortadaDeBiblioteca } from "@/componentes/Portada/PortadaDeBiblioteca";
import { coincide, totalesPorEstado, type FiltroDeEstado } from "@/juegos/busqueda";
import { estadoDeJuego } from "@/juegos/estado";
import { textoDeTotal } from "@/juegos/textos";
import { Marco } from "@/pantallas/Marco/Marco";
import type { Juego } from "@/steam/biblioteca";
import estilos from "./VistaDeBiblioteca.module.css";

const FILTROS: [FiltroDeEstado, string][] = [["todos", "Todos"], ["jugado", "Jugado"], ["apenas-probado", "Apenas probado"], ["sin-jugar", "Sin jugar"]];

const JuegoDeLista = memo(PortadaDeBiblioteca);

/** Los que no coinciden se ocultan en vez de quitarse, para no volver a cargar su portada. */
const Cuadricula = memo(function Cuadricula({ juegos, visibles, arriba }: { juegos: Juego[]; visibles: Set<number>; arriba: boolean }) {
  return (
    <ul className={estilos.cuadricula}>
      {juegos.map(({ id, nombre, minutos, enlace, imagen }, i) => (
        <li key={id} hidden={!visibles.has(id)}>
          <JuegoDeLista nombre={nombre} minutos={minutos} enlace={enlace} imagen={imagen} inmediata={arriba && i < 6} />
        </li>
      ))}
    </ul>
  );
});

type Props = {
  juegos: Juego[];
  pie: ReactNode;
  pieAncho?: boolean;
  /** Nivel del título «Biblioteca», según lo que haya encima. */
  titulo?: "h1" | "h2";
  /** Línea bajo el título, como la fecha de lectura. */
  detalle?: ReactNode;
  aviso?: ReactNode;
  /** Lo que va encima de la Biblioteca: las recomendaciones. */
  children?: ReactNode;
  /** Lo que va después del último juego. */
  final?: ReactNode;
};

/** La Biblioteca con sus filtros, en el menú, y su buscador. Filtrar y buscar es inmediato, sin animación. */
export function VistaDeBiblioteca({ juegos, pie, pieAncho, titulo: Titulo = "h2", detalle, aviso, children, final }: Props) {
  const [filtro, setFiltro] = useState<FiltroDeEstado>("todos");
  const [texto, setTexto] = useState("");
  const buscado = useDeferredValue(texto);
  const id = useId();
  const seccion = useRef<HTMLElement>(null);

  const totales = useMemo(() => totalesPorEstado(juegos), [juegos]);
  const visibles = useMemo(
    () => new Set(juegos.filter((j) => (filtro === "todos" || estadoDeJuego(j.minutos) === filtro) && coincide(j.nombre, buscado)).map((j) => j.id)),
    [juegos, filtro, buscado],
  );

  function elegir(nuevo: FiltroDeEstado) {
    setFiltro(nuevo);
    // El menú acompaña al bajar: sin esto, se podría filtrar sin ver qué cambió.
    const arriba = seccion.current?.getBoundingClientRect().top ?? 0;
    if (arriba < 0 || arriba > innerHeight / 2) seccion.current?.scrollIntoView();
  }

  const filtros = (
    <ul className={estilos.filtros}>
      {FILTROS.map(([valor, nombre]) => (
        <li key={valor}><Filtro nombre={nombre} total={totales[valor]} elegido={filtro === valor} onClick={() => elegir(valor)} /></li>
      ))}
    </ul>
  );

  return (
    <Marco filtros={filtros} pie={pie} pieAncho={pieAncho}>
      {children}
      <section ref={seccion} className={children ? `${estilos.biblioteca} ${estilos.debajo}` : estilos.biblioteca} aria-labelledby={id}>
        <div className={estilos.cabecera}>
          <div>
            <Titulo id={id} className={estilos.titulo}>Biblioteca <span className={estilos.total}>{visibles.size.toLocaleString("es-MX")}</span></Titulo>
            {detalle && <div className={estilos.detalle}>{detalle}</div>}
          </div>
          <Buscador nombre="Buscar en tu biblioteca" value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        {aviso && <div className={estilos.aviso}>{aviso}</div>}
        <p className="oculto" role="status">{(buscado || filtro !== "todos") && textoDeTotal(visibles.size)}</p>
        {visibles.size === 0 && <p className={estilos.vacio}>Ningún juego coincide. Prueba con otro nombre o cambia el filtro.</p>}
        <Cuadricula juegos={juegos} visibles={visibles} arriba={!children} />
      </section>
      {final}
    </Marco>
  );
}
