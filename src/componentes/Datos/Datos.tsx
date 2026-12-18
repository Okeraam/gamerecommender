import estilos from "./Datos.module.css";

/** Datos breves de un juego: precio, reseñas o aviso de contenido. */
export function Datos({ datos }: { datos: string[] }) {
  return <ul className={estilos.datos}>{datos.map((dato) => <li key={dato}>{dato}</li>)}</ul>;
}
