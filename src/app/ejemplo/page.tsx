import type { Metadata } from "next";
import { BotonSteam } from "@/componentes/BotonSteam/BotonSteam";
import { BIBLIOTECA_DE_EJEMPLO } from "@/juegos/ejemplo";
import { VistaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/VistaDeBiblioteca";
import estilos from "./ejemplo.module.css";
import { RecomendacionesDeEjemplo } from "./RecomendacionesDeEjemplo";

export const metadata: Metadata = {
  title: "Ejemplo",
  description: "Así se ve una biblioteca de Steam con recomendaciones, sin necesidad de entrar.",
};

export default function PaginaDeEjemplo() {
  return (
    <VistaDeBiblioteca
      juegos={BIBLIOTECA_DE_EJEMPLO}
      pieAncho
      pie={<div className={estilos.pie}><p>Esta biblioteca es un ejemplo.</p><BotonSteam href="/entrar" /></div>}
    >
      <h1 className="oculto">Ejemplo de Game Recommender</h1>
      <RecomendacionesDeEjemplo />
    </VistaDeBiblioteca>
  );
}
