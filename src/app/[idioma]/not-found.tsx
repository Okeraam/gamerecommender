import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { ruta } from "@/idiomas/idiomas";
import { leerIdioma, leerTextos } from "@/idiomas/servidor";
import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./biblioteca/biblioteca.module.css";

export default async function NoEncontrada() {
  const [idioma, { noExiste: t }] = await Promise.all([leerIdioma(), leerTextos()]);
  return (
    <Marco pagina="inicio">
      <h1 className={estilos.titulo}>{t.encabezado}</h1>
      <div className={estilos.aviso}>
        <p>{t.explicacion}</p>
        <EnlaceBoton href={ruta("inicio", idioma)}>{t.volver}</EnlaceBoton>
      </div>
    </Marco>
  );
}
