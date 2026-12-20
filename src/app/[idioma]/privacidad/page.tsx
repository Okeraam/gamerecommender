import { leerIdioma, leerTextos, metadatosDe } from "@/idiomas/servidor";
import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./privacidad.module.css";
import { PrivacidadEnEspanol } from "./PrivacidadEnEspanol";
import { PrivacidadEnIngles } from "./PrivacidadEnIngles";

export const generateMetadata = async () => metadatosDe("privacidad", (await leerTextos()).privacidad);

/** Si cambia lo que se guarda o quién lo recibe, cambian también los dos textos y su fecha. */
export default async function Privacidad() {
  return (
    <Marco pagina="privacidad">
      <article className={estilos.texto}>{(await leerIdioma()) === "es" ? <PrivacidadEnEspanol /> : <PrivacidadEnIngles />}</article>
    </Marco>
  );
}
