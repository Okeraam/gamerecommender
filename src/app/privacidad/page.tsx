import type { Metadata } from "next";
import { Marco } from "@/pantallas/Marco/Marco";
import estilos from "./privacidad.module.css";

export const metadata: Metadata = {
  title: "Privacidad",
  description: "Qué datos guarda Game Recommender, dónde, durante cuánto tiempo y cómo borrarlos.",
};

/** Si cambia lo que se guarda o quién lo recibe, cambia también este texto y su fecha. */
export default function Privacidad() {
  return (
    <Marco>
      <article className={estilos.texto}>
        <h1>Privacidad</h1>
        <p className={estilos.fecha}>Última actualización: 19 de diciembre de 2026</p>
        <p>
          Game Recommender es un proyecto personal y gratuito. No tiene publicidad, no mide lo que haces y no vende tus datos. Guarda lo mínimo para mostrarte tu biblioteca y recomendarte juegos.
        </p>

        <h2>Qué se guarda</h2>
        <p>Si solo ves el ejemplo, nada. Si entras con Steam:</p>
        <ul>
          <li>Tu SteamID, el número público de tu cuenta, con la fecha de tu primera y tu última entrada.</li>
          <li>Una copia de tu biblioteca: tus juegos y el tiempo que has jugado a cada uno.</li>
          <li>Tus 10 últimas consultas: lo que escribiste, la fecha y los juegos recomendados.</li>
          <li>Los juegos que marcaste como «No me interesa».</li>
          <li>Cuántas consultas has hecho hoy, con un código en lugar de tu SteamID.</li>
        </ul>
        <p>
          Tu nombre de Steam no va a la base de datos: queda hasta 24 horas en la memoria del servidor. La página nunca ve tu contraseña, porque la escribes en el sitio de Steam. Tus juegos se leen solo cuando usas la página.
        </p>

        <h2>Dónde y quién los recibe</h2>
        <ul>
          <li><strong>Supabase</strong> guarda la base de datos en Estados Unidos.</li>
          <li><strong>Vercel</strong> aloja la página en Estados Unidos. Como cualquier servidor, recibe datos técnicos de tu visita, como tu dirección IP.</li>
          <li>
            <strong>Cloudflare</strong> ejecuta la IA. Recibe los juegos a los que más has jugado, con sus horas, los que te podría recomendar y lo que escribes al pedir. No recibe tu nombre ni tu SteamID. Según{" "}
            <a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/">sus condiciones</a>, no lo conserva después de responder ni lo usa para entrenar modelos.
          </li>
          <li><strong>Steam</strong> confirma quién eres y da los datos de los juegos. Las portadas se cargan desde sus servidores, que reciben tu dirección IP.</li>
        </ul>
        <p>No escribas datos personales al pedir recomendaciones: no hacen falta.</p>

        <h2>Cookies</h2>
        <p>
          Hay dos, y las dos son necesarias: una protege la entrada con Steam y dura 10 minutos; la otra mantiene tu sesión 30 días, o hasta que salgas. No hay cookies de publicidad ni de seguimiento.
        </p>

        <h2>Cuánto duran y cómo borrarlos</h2>
        <p>
          Puedes borrarlo todo cuando quieras con «Borrar mis datos», al final de tu biblioteca. Si no entras en 12 meses, se borran solos. Solo queda, hasta el día siguiente, cuántas consultas hiciste hoy, sin guardar quién eres.
        </p>

        <h2>Menores</h2>
        <p>
          Steam pide tener al menos 13 años para abrir una cuenta, y esta página también. No recomienda juegos con contenido sexual explícito.
        </p>

        <h2>Recomendaciones y datos de Steam</h2>
        <p>
          Las recomendaciones las elige una IA y pueden equivocarse. Los datos de Steam se muestran tal como llegan, sin garantía de que sean exactos, estén completos o estén siempre disponibles. Ni Valve, ni Steam, ni quienes publican los juegos responden por ellos ni por los daños que cause usarlos.
        </p>
        <p>Esta página no tiene relación con Valve ni con Steam, que son marcas de Valve Corporation.</p>

        <h2>Contacto</h2>
        <p>
          Si tienes una duda, escribe en <a href="https://github.com/Okeraam/gamerecommender/issues">GitHub</a>. Lo que escribas allí es público: no pongas datos personales.
        </p>
      </article>
    </Marco>
  );
}
