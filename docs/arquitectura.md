# Arquitectura

Están programadas las pantallas, la entrada con Steam, la lectura de la **Biblioteca**, la base de datos y las **Recomendaciones**. La página está publicada en [gamerecommender-one.vercel.app](https://gamerecommender-one.vercel.app). Última actualización: 19 de diciembre de 2026.

Los términos en negrita están definidos en el [glosario](../GLOSSARY.md).

## Piezas

| Pieza | Propuesta | Para qué |
|---|---|---|
| Página y servidor | Next.js con TypeScript en Vercel | Un solo proyecto |
| Base de datos | Postgres en Supabase, plan gratuito | Últimas **Recomendaciones**, **Descartados**, copias temporales y contadores de uso |
| IA | Gemma 4 26B en Cloudflare Workers AI, plan gratuito ([ADR 0005](adr/0005-cloudflare-workers-ai-para-la-muestra.md)) | Interpretar el **Ajuste**, elegir juegos y escribir **Motivos** |
| Datos de juegos | Steam | **Biblioteca**, **Catálogo**, etiquetas, reseñas, precios y portadas |

Las API keys viven solo en el servidor. El navegador nunca habla directamente con la API de Steam ni con la de la IA.

## Idiomas

El español va sin prefijo y el inglés, bajo `/en`, con sus propios nombres: `/biblioteca` y `/en/library`. Las dos usan las mismas páginas, en `src/app/[idioma]/`.

- **Cuál se ve.** Quien abre una dirección en español pasa al inglés si lo eligió antes o si su navegador no incluye el español. La elección se guarda un año en la cookie `idioma`, solo cuando alguien pulsa el cambio de idioma, y manda sobre el navegador. Una dirección en inglés se respeta siempre.
- **Cómo se decide.** Con las reglas de `next.config.ts`, sin código en cada visita. Así las páginas públicas siguen siendo estáticas.
- **Al entrar con Steam**, el idioma viaja en la dirección de vuelta, que Steam firma.
- **Steam** da etiquetas, descripciones y precios en el idioma de la página: en español, para México y en pesos; en inglés, para Estados Unidos y en dólares.
- **Los Motivos** se escriben en el idioma en que se pidieron, que se guarda con ellos. En el otro idioma se ven sin traducir, marcados para los lectores de pantalla. El estado y las reseñas sí cambian, porque se escriben al mostrarlos.

## Cómo entra el Jugador

Steam usa OpenID 2.0 y no exige clave para entrar.

1. `/entrar` guarda un código al azar en una cookie de 10 minutos y manda al **Jugador** a Steam con ese código en la dirección de vuelta.
2. Steam lo devuelve a `/entrar/vuelta`. Si el código no coincide con el de la cookie, se rechaza. Así nadie puede hacer que otra persona abra sesión con una cuenta ajena mediante un enlace.
3. El servidor revisa que la respuesta sea para esta página y le pregunta a Steam si es auténtica. Sin ese sí, no hay sesión: la respuesta pasa por el navegador y cualquiera podría inventarla.
4. Se anota al **Jugador** en la base de datos y se abre una sesión de 30 días, en una cookie cifrada que el código del navegador no puede leer. Solo contiene el SteamID y el identificador interno del **Jugador**.
5. En cada visita se comprueba que ese **Jugador** siga existiendo. Al borrar sus datos, todas sus sesiones dejan de valer, también las de otros dispositivos.

Si la base de datos no responde, basta con la cookie. Quien entró mientras tanto tendrá que volver a entrar cuando se recupere.

La dirección de la página se configura en `SITIO_URL`. No se toma de la petición, porque quien la envía puede falsearla.

## Cómo se lee la Biblioteca

1. Se piden a Steam todos los juegos del **Jugador**, incluidos los gratuitos que ha jugado. La API key va en una cabecera, nunca en la dirección.
2. Se piden las fichas de la tienda en lotes de 200 para conocer la portada y el tipo. Se quitan programas, bandas sonoras y vídeos. Un juego retirado de la tienda se conserva.
3. Se ordena por horas jugadas y se guarda 24 horas en la base de datos. «Actualizar» la vuelve a leer, como mucho una vez por minuto.

| Respuesta de Steam | Qué significa |
|---|---|
| Sin total de juegos, dos veces seguidas | Los detalles de los juegos son privados, y se borra la copia guardada. Se pregunta dos veces porque a veces Steam responde así por error |
| Total de cero | La cuenta no tiene juegos |
| Error o más de 15 segundos | Steam no responde. Se muestra la última copia, con su fecha, si la hay |
| La clave no vale | Fallo nuestro: la página lo dice sin detalles y el registro del servidor explica la causa |
| Fallan las fichas, pero no los juegos | Se muestran todos, con un aviso, y la copia dura muy poco |

Si la base de datos no responde, la copia vive en la memoria del servidor, se pierde al reiniciarlo y no hay una anterior que mostrar. Tras un fallo, la página deja de intentarlo durante 30 segundos, para no esperar en cada visita.

## Cómo se genera una consulta

1. **Revisar los límites.** El servidor aparta una consulta del límite diario y su costo máximo del total gratuito del día antes de llamar a la IA. Así, dos consultas simultáneas no pueden rebasarlos.
2. **Leer la Biblioteca** desde la copia temporal o desde Steam.
3. **Calcular los Gustos.** Cada etiqueta suma según las horas de los juegos que la tienen. Las horas se suavizan para que un juego con 2,000 horas no tape a los demás, y las etiquetas que lleva casi toda la **Biblioteca** pesan menos. No se tiene en cuenta cuándo se jugó.
4. **Interpretar el Ajuste, si lo hay.** Una llamada breve a la IA lo convierte en etiquetas de Steam que buscar y que evitar. Las sexuales no se le ofrecen. Sin este paso, quien pida "algo de terror" solo vería terror si ya estuviera en sus **Gustos**.
5. **Reunir Candidatos**, hasta 40 por sección:
   - **Ya lo tienes**: juegos **Sin jugar** o **Apenas probados** de la **Biblioteca**.
   - **Por descubrir**: juegos del **Catálogo** buscados con hasta 12 combinaciones de etiquetas, sin los que ya están en la **Biblioteca** ni los que tienen menos de 200 reseñas.
   - En ambos casos se quitan los **Descartados**, lo que el **Ajuste** pide evitar y los juegos con contenido sexual explícito: los avisos 3 y 4 de Steam y la etiqueta Hentai.
   - Lo recomendado en las últimas consultas solo vuelve si quedan menos de 10.
6. **Pedir la elección a la IA**, que responde en JSON con el juego, la sección y el **Motivo**. También copia el nombre del juego antes de cada **Motivo**: sin eso, a veces describía el primero con los datos de otro.
7. **Validar.** Se elimina cualquier juego que no estuviera entre los **Candidatos**, los repetidos y los que sobren. Los **Motivos** demasiado largos se recortan. No se comprueba si lo que dicen es cierto.
8. **Guardar y mostrar.**

## Qué recibe la IA

- Los **Gustos** y los juegos más jugados, con sus horas.
- Los **Candidatos**, con etiquetas y reseñas.
- El **Ajuste**, con un máximo de 200 caracteres.

Nunca recibe el nombre ni el SteamID. El **Ajuste** se trata como un dato y no como una instrucción: aunque alguien intente manipular a la IA, la validación solo deja pasar juegos de la lista.

## Uso de Cloudflare Workers AI

- Se llama por HTTPS desde el servidor, con `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN`. No hace falta alojar la página en Cloudflare.
- El modelo es `@cf/google/gemma-4-26b-a4b-it`, con el razonamiento apagado: razonando tardó entre 1 y 2 minutos. Está escrito en `src/recomendador/cloudflare.ts`, lo único que conoce al proveedor.
- Una **Consulta** tarda entre 10 y 20 segundos y gasta entre 60 y 100 neuronas. Se apartan 250 y después se anota lo real. El total propio es de 9,500, para dejar margen.
- La parte gratuita es de 10,000 neuronas al día para toda la cuenta y se renueva a las 00:00 UTC. Al agotarse llega el error 3036, que la página trata como un caso previsto.
- La respuesta puede no respetar el esquema pedido. Se valida siempre y se reintenta una vez.
- Todo debe caber en 52 segundos, porque Vercel corta a los 60.

## Base de datos

Se usa Supabase. Tiene seis tablas: `jugadores`, `cuentas`, `bibliotecas`, `consultas`, `descartados` y `uso_de_ia`. Las fichas de los juegos no se guardan: Steam responde a 12 búsquedas en menos de un segundo.

- Solo el servidor se conecta, directamente a Postgres. El navegador no usa Supabase, así que no hacen falta sus API keys.
- La sesión sigue siendo la propia, con Steam. No se usa Supabase Auth.
- Todas las tablas llevan activada la seguridad por filas (RLS) y ninguna política. Así, la API pública de Supabase no deja leer ni escribir nada.
- Hay una sola dirección, la del *transaction pooler*, para la página y para los cambios de tablas. Está pensada para servidores como los de Vercel y no admite sentencias preparadas. La conexión directa no sirve en redes sin IPv6, como la del dueño.
- Cada cambio de tablas es un archivo SQL numerado en [`base-de-datos/`](../base-de-datos/). `npm run tablas` aplica los que falten y los apunta en `cambios_de_tablas`.
- Una tarea diaria, `/tareas/diaria`, borra los datos de quien lleva 12 meses sin entrar y el uso de la IA de días anteriores. Los ausentes también se borran cuando entra cualquier otro **Jugador**.
- `uso_de_ia` no está ligada al **Jugador** y sobrevive al borrado de sus datos. Si no, bastaría con borrar y volver a entrar para tener más **Consultas**. Guarda un código calculado con `SESION_CLAVE`, no el SteamID, y se vacía con la primera **Consulta** de otro día.

## Publicación

- Vercel está conectado al repositorio: cada cambio en `main` se publica solo. Por eso, a `main` solo llega lo ya probado.
- `vercel.json` fija la región `iad1`, en Virginia, junto a la base de datos, y la hora de la tarea diaria.
- Las claves están en las variables de entorno de Vercel, solo para producción. Así, una versión de prueba no toca los datos reales. `SESION_CLAVE` es distinta de la de desarrollo. Cambiar una clave no tiene efecto hasta volver a publicar.
- La tarea diaria exige `CRON_SECRET`, que Vercel envía solo. Sin esa clave no responde a nadie.
- Los cambios de tablas se aplican con `npm run tablas` antes de publicar el código que los usa.

## Modelo de datos

| Entidad | Contenido | Duración |
|---|---|---|
| Jugador | Identificador interno, fecha de alta y última entrada | Hasta que lo borre |
| Cuenta | **Plataforma** y su identificador, ligados al Jugador | Hasta que lo borre |
| Copia de la Biblioteca | Juegos, minutos jugados y fecha de lectura | 24 horas; se conserva la última solo si Steam falla |
| Consulta | Fecha, **Ajuste** y sus **Recomendaciones**, con el idioma de los **Motivos** | Las 10 últimas. El precio deja de mostrarse al día siguiente |
| Descartado | Jugador y juego | Hasta que borre sus datos |
| Uso de IA | Consultas por Jugador y día, y total del día | El día en curso |

Cada juego y cada cuenta llevan su **Plataforma**. Al añadir otra, no hay que cambiar el resto del modelo. Reconocer que un juego de Steam y uno de Xbox son el mismo queda para esa fase.

## Riesgos

| Riesgo | Qué hacemos |
|---|---|
| La búsqueda por etiquetas y la consulta en lote de Steam funcionan, pero no sabemos si Valve las garantiza | Aislarlas en un solo módulo y guardar copias. Si fallan, **Ya lo tienes** sigue funcionando |
| Alguien intenta agotar el presupuesto | Entrar con Steam, límite diario por **Jugador** y parte gratuita que no cobra al agotarse |
| La IA empieza a costar dinero | Mantener la cuenta de Cloudflare en el plan gratuito, sin contratar Workers Paid |
| Los **Motivos** inventan datos | Dar datos reales en los **Candidatos**, pedir que no se citen cifras que no estén ahí y hacer que la IA copie el nombre del juego antes de describirlo |
| La duración no aparece en los datos de Steam que revisamos, así que "algo corto" es una estimación de la IA | No mostrar horas de duración. Evaluar una fuente especializada más adelante |
| Supabase [pausa los proyectos gratuitos](https://supabase.com/pricing) tras una semana sin actividad y no les hace copias de seguridad | Que entrar y ver la **Biblioteca** funcionen aunque la base de datos no responda. La tarea diaria de Vercel la mantiene activa. Supabase avisa por correo antes de pausar |
| La IA elegida deja de estar disponible o sale cara | Aislar el modelo y al proveedor en un solo módulo |

## Obligaciones con Steam

Según los [términos de la API](https://steamcommunity.com/dev/apiterms):

- Publicar una política de privacidad que diga qué datos se guardan y en qué países. Está en `/privacidad`, y hay que cambiarla si cambia lo que se guarda o quién lo recibe.
- Consultar los datos de una persona solo cuando ella lo pide.
- No aparentar relación con Valve.
- No pasar de 100,000 llamadas al día.

## Comprobaciones pendientes

- Al publicar el inglés: que Vercel elija el idioma según el navegador igual que en local.
- Con una cuenta que oculte solo su tiempo de juego: ver qué responde Steam, para no mostrar todo como **Sin jugar**.
- Con una biblioteca real: revisar si las **Recomendaciones** aciertan. La comparación de modelos se hizo con la de la **Demo**.
