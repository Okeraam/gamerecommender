import estilos from "./Cuenta.module.css";

type Props = {
  nombre: string;
  /** Para sitios estrechos. El nombre sigue disponible para lectores de pantalla. */
  soloInicial?: boolean;
};

export function Cuenta({ nombre, soloInicial = false }: Props) {
  const [inicial = ""] = nombre.trim();
  return (
    <p className={estilos.cuenta}>
      <span className={estilos.inicial} aria-hidden="true">{inicial.toLocaleUpperCase("es")}</span>
      <span className={soloInicial ? "oculto" : estilos.nombre}>{nombre}</span>
    </p>
  );
}
