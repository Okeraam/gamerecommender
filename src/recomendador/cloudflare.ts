import "server-only";

// Lo único que sabe que la IA es de Cloudflare. Para cambiar de proveedor basta con este archivo.

const MODELO = "@cf/google/gemma-4-26b-a4b-it";
/** Si no llega respuesta, no sabemos cuánto costó: se cuenta como una petición grande. */
const GASTO_SIN_SABER = 100;
/** Se acabó la parte gratuita del día. */
const AGOTADA = 3036;

export class IaAgotada extends Error {}

type Pregunta = { instrucciones: string; datos: unknown; esquema: object; temperatura: number; maximo: number; espera: number };
type Respuesta = {
  errors?: { code?: number; message?: string }[];
  result?: { choices?: { message?: { content?: string | null } }[]; usage?: { neurons?: number } };
};

/**
 * Pregunta a la IA y devuelve lo que responde, ya leído como JSON pero sin comprobar, o `null` si no sirve.
 * `gasto` son las neuronas. Lanza IaAgotada si hoy no queda nada gratis.
 */
export async function preguntar({ instrucciones, datos, esquema, temperatura, maximo, espera }: Pregunta): Promise<{ respuesta: unknown; gasto: number }> {
  const cuenta = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const clave = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!cuenta || !clave) throw new Error("Faltan CLOUDFLARE_ACCOUNT_ID o CLOUDFLARE_API_TOKEN. Mira .env.example");
  let gasto = GASTO_SIN_SABER;
  try {
    const peticion = await fetch(`https://api.cloudflare.com/client/v4/accounts/${cuenta}/ai/run/${MODELO}`, {
      method: "POST",
      headers: { authorization: `Bearer ${clave}`, "content-type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(espera),
      body: JSON.stringify({
        messages: [{ role: "system", content: instrucciones }, { role: "user", content: JSON.stringify(datos) }],
        temperature: temperatura,
        max_tokens: maximo,
        // Razonando tarda hasta dos minutos y no elige mejor.
        chat_template_kwargs: { enable_thinking: false },
        response_format: { type: "json_schema", json_schema: { name: "respuesta", strict: true, schema: esquema } },
      }),
    });
    const { errors, result } = (await peticion.json()) as Respuesta;
    if (!peticion.ok) {
      if (errors?.some(({ code }) => code === AGOTADA)) throw new IaAgotada("Se acabó la parte gratuita de hoy");
      gasto = 0;
      throw new Error(`Cloudflare respondió ${peticion.status}: ${errors?.map(({ code, message }) => `${code} ${message}`).join("; ")}`);
    }
    gasto = result?.usage?.neurons ?? GASTO_SIN_SABER;
    return { respuesta: JSON.parse(result?.choices?.[0]?.message?.content ?? ""), gasto };
  } catch (error) {
    if (error instanceof IaAgotada) throw error;
    console.error("La IA no dio una respuesta que sirva:", error);
    return { respuesta: null, gasto };
  }
}
