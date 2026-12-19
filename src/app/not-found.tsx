import type { Metadata } from "next";
import { EnlaceBoton } from "@/componentes/Boton/EnlaceBoton";
import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./biblioteca/biblioteca.module.css";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <Marco>
      <h1 className={estilos.titulo}>Esta página no existe</h1>
      <div className={estilos.aviso}>
        <p>Puede que el enlace esté incompleto o que la página haya cambiado de sitio.</p>
        <EnlaceBoton href="/">Ir al inicio</EnlaceBoton>
      </div>
    </Marco>
  );
}
