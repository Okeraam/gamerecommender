import { BotonSteam } from "@/componentes/BotonSteam/BotonSteam";
import { leerTextos, metadatosDe } from "@/idiomas/servidor";
import { BIBLIOTECA_DE_EJEMPLO } from "@/juegos/ejemplo";
import { VistaDeBiblioteca } from "@/pantallas/VistaDeBiblioteca/VistaDeBiblioteca";
import estilos from "./ejemplo.module.css";
import { RecomendacionesDeEjemplo } from "./RecomendacionesDeEjemplo";

export const generateMetadata = async () => metadatosDe("ejemplo", (await leerTextos()).ejemplo);

export default async function PaginaDeEjemplo() {
  const t = (await leerTextos()).ejemplo;
  return (
    <VistaDeBiblioteca
      pagina="ejemplo"
      juegos={BIBLIOTECA_DE_EJEMPLO}
      pieAncho
      pie={<div className={estilos.pie}><p>{t.aviso}</p><BotonSteam /></div>}
    >
      <h1 className="oculto">{t.encabezado}</h1>
      <RecomendacionesDeEjemplo />
    </VistaDeBiblioteca>
  );
}
