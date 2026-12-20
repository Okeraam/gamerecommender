"use client";

import { memo, useDeferredValue, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Buscador } from "@/componentes/Buscador/Buscador";
import { Filtro } from "@/componentes/Filtro/Filtro";
import { PortadaDeBiblioteca } from "@/componentes/Portada/PortadaDeBiblioteca";
import { useTextos } from "@/idiomas/contexto";
import type { Pagina } from "@/idiomas/idiomas";
import { coincide, totalesPorEstado, type FiltroDeEstado } from "@/juegos/busqueda";
import { estadoDeJuego } from "@/juegos/estado";
import { Marco } from "@/pantallas/Marco/Marco";
import type { Juego } from "@/steam/biblioteca";
import estilos from "./VistaDeBiblioteca.module.css";

const FILTROS: FiltroDeEstado[] = ["todos", "jugado", "apenas-probado", "sin-jugar"];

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
  pagina: Pagina;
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
export function VistaDeBiblioteca({ pagina, juegos, pie, pieAncho, titulo: Titulo = "h2", detalle, aviso, children, final }: Props) {
  const { estados, numero, biblioteca: t } = useTextos();
  const [filtro, setFiltro] = useState<FiltroDeEstado>("todos");
  const [texto, setTexto] = useState("");
  const buscado = useDeferredValue(texto);
  const id = useId();
  const seccion = useRef<HTMLElement>(null);

  const totales = useMemo(() => totalesPorEstado(juegos), [juegos]);
  // Los juegos llegan ordenados por horas: cada estado se muestra con el más jugado, y «Todos», con los cuatro primeros.
  const muestras = useMemo(
    () => Object.fromEntries(FILTROS.map((valor) => [valor, valor === "todos" ? juegos.slice(0, 4) : juegos.filter((j) => estadoDeJuego(j.minutos) === valor).slice(0, 1)])),
    [juegos],
  );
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
      {FILTROS.map((valor) => (
        <li key={valor}><Filtro nombre={valor === "todos" ? t.todos : estados[valor]} total={totales[valor]} parte={totales[valor] / (juegos.length || 1)} muestra={muestras[valor]} elegido={filtro === valor} onClick={() => elegir(valor)} /></li>
      ))}
    </ul>
  );

  return (
    <Marco pagina={pagina} filtros={filtros} pie={pie} pieAncho={pieAncho}>
      {children}
      <section ref={seccion} className={children ? `${estilos.biblioteca} ${estilos.debajo}` : estilos.biblioteca} aria-labelledby={id}>
        <div className={estilos.cabecera}>
          <div>
            <Titulo id={id} className={estilos.titulo}>{t.titulo} <span className={estilos.total}>{numero(visibles.size)}</span></Titulo>
            {detalle && <div className={estilos.detalle}>{detalle}</div>}
          </div>
          <Buscador nombre={t.buscar} value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        {aviso && <div className={estilos.aviso}>{aviso}</div>}
        <p className="oculto" role="status">{(buscado || filtro !== "todos") && t.total(visibles.size)}</p>
        {visibles.size === 0 && <p className={estilos.vacio}>{t.nadaCoincide}</p>}
        <Cuadricula juegos={juegos} visibles={visibles} arriba={!children} />
      </section>
      {final}
    </Marco>
  );
}
