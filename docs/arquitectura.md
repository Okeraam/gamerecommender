# Arquitectura

Están programados los componentes de la interfaz, la entrada con Steam y la lectura de la **Biblioteca**. El resto es diseño propuesto. Última actualización: 17 de diciembre de 2026.

Los términos en negrita están definidos en el [glosario](../GLOSSARY.md).

## Piezas

| Pieza | Propuesta | Para qué |
|---|---|---|
| Página y servidor | Next.js con TypeScript en Vercel | Un solo proyecto |
| Base de datos | Postgres en Supabase, plan gratuito | Últimas **Recomendaciones**, **Descartados**, copias temporales y contadores de uso |
| IA | Claude Haiku 5.5 ([ADR 0004](adr/0004-claude-haiku-como-ia.md)) | Interpretar el **Ajuste**, elegir juegos y escribir **Motivos** |
| Datos de juegos | Steam | **Biblioteca**, **Catálogo**, etiquetas, reseñas, precios y portadas |

Las API keys viven solo en el servidor. El navegador nunca habla directamente con la API de Steam ni con la de la IA.

## Cómo entra el Jugador

Steam usa OpenID 2.0 y no exige clave para entrar.

1. `/entrar` guarda un código al azar en una cookie de 10 minutos y manda al **Jugador** a Steam con ese código en la dirección de vuelta.
2. Steam lo devuelve a `/entrar/vuelta`. Si el código no coincide con el de la cookie, se rechaza. Así nadie puede hacer que otra persona abra sesión con una cuenta ajena mediante un enlace.
3. El servidor revisa que la respuesta sea para esta página y le pregunta a Steam si es auténtica. Sin ese sí, no hay sesión: la respuesta pasa por el navegador y cualquiera podría inventarla.
4. Se abre una sesión de 30 días en una cookie cifrada que solo contiene el SteamID y que el código del navegador no puede leer.

La dirección de la página se configura en `SITIO_URL`. No se toma de la petición, porque quien la envía puede falsearla.

## Cómo se lee la Biblioteca

1. Se piden a Steam todos los juegos del **Jugador**, incluidos los gratuitos que ha jugado. La API key va en una cabecera, nunca en la dirección.
2. Se piden las fichas de la tienda en lotes de 200 para conocer la portada y el tipo. Se quitan programas, bandas sonoras y vídeos. Un juego retirado de la tienda se conserva.
3. Se ordena por horas jugadas y se guarda 24 horas. «Actualizar» la vuelve a leer, como mucho una vez por minuto.

| Respuesta de Steam | Qué significa |
|---|---|
| Sin total de juegos, dos veces seguidas | Los detalles de los juegos son privados. Se pregunta dos veces porque a veces Steam responde así por error |
| Total de cero | La cuenta no tiene juegos |
| Error o más de 15 segundos | Steam no responde |
| La clave no vale | Fallo nuestro: la página lo dice sin detalles y el registro del servidor explica la causa |
| Fallan las fichas, pero no los juegos | Se muestran todos, con un aviso, y la copia dura muy poco |

**Límite actual:** sin base de datos, la copia vive en la memoria del servidor. Se pierde al reiniciarlo, y si Steam falla no se puede mostrar la última.

## Cómo se genera una consulta

1. **Revisar los límites.** El servidor aparta una consulta del límite diario y su costo máximo del tope mensual antes de llamar a la IA. Así, dos consultas simultáneas no pueden rebasarlos.
2. **Leer la Biblioteca** desde la copia temporal o desde Steam.
3. **Calcular los Gustos.** Cada etiqueta suma según las horas de los juegos que la tienen. Las horas se suavizan para que un juego con 2,000 horas no tape a los demás, y lo jugado recientemente pesa más.
4. **Interpretar el Ajuste, si lo hay.** Una llamada breve a la IA lo convierte en etiquetas de Steam. Sin este paso, quien pida "algo de terror" solo vería terror si ya estuviera en sus **Gustos**.
5. **Reunir Candidatos**, hasta 40 por sección:
   - **Ya lo tienes**: juegos **Sin jugar** o **Apenas probados** de la **Biblioteca**.
   - **Por descubrir**: juegos del **Catálogo** buscados por etiquetas, sin los que ya están en la **Biblioteca**.
   - En ambos casos se quitan los **Descartados**, lo recomendado en las últimas consultas y los juegos con contenido sexual explícito.
6. **Pedir la elección a la IA**, que responde en JSON con el juego, la sección y el **Motivo**.
7. **Validar.** Se elimina cualquier juego que no estuviera entre los **Candidatos**, los repetidos y los que sobren. Los **Motivos** demasiado largos se recortan.
8. **Guardar y mostrar.**

## Qué recibe la IA

- Los **Gustos** y los juegos más jugados, con sus horas.
- Los **Candidatos**, con etiquetas y reseñas.
- El **Ajuste**, con un máximo de 200 caracteres.

Nunca recibe el nombre ni el SteamID. El **Ajuste** se trata como un dato y no como una instrucción: aunque alguien intente manipular a la IA, la validación solo deja pasar juegos de la lista.

## Uso de Claude Haiku 5.5

- Identificador del modelo: `claude-haiku-5-5`.
- Admite respuestas en JSON con un esquema fijo.
- Razona antes de responder, y ese razonamiento se cobra como salida. Se ajusta con el nivel de esfuerzo: bajo para interpretar el **Ajuste**, y por definir con pruebas para elegir juegos.
- Puede rechazar una petición. La página lo trata como un caso previsto y no como un error.
- Las peticiones deben quedar por debajo de 100,000 tokens, porque a partir de ahí el precio se multiplica por cinco. Estimamos unos 12,000.

## Base de datos

Se usa Supabase, y se añade después de las pantallas.

- Solo el servidor se conecta, directamente a Postgres. El navegador no usa Supabase, así que no hacen falta sus API keys.
- La sesión sigue siendo la propia, con Steam. No se usa Supabase Auth.
- Todas las tablas llevan activada la seguridad por filas (RLS) y ninguna política. Así, la API pública de Supabase no deja leer ni escribir nada.
- Hay una sola dirección, la del *transaction pooler*, para la página y para los cambios de tablas. Está pensada para servidores como los de Vercel y no admite sentencias preparadas. La conexión directa no sirve en redes sin IPv6, como la del dueño.
- Cada cambio de tablas se guarda en el repositorio como un archivo SQL numerado.

## Modelo de datos

| Entidad | Contenido | Duración |
|---|---|---|
| Jugador | Identificador interno | Hasta que lo borre |
| Cuenta | **Plataforma** y su identificador, ligados al Jugador | Hasta que lo borre |
| Copia de la Biblioteca | Juegos, minutos jugados y fecha de lectura | 24 horas; se conserva la última solo si Steam falla |
| Juego | **Plataforma**, identificador, nombre, etiquetas, reseñas y portada | Se renueva periódicamente |
| Consulta | Fecha, **Ajuste** y sus **Recomendaciones** | Las 10 últimas |
| Descartado | Jugador y juego | Hasta que lo quite o borre sus datos |
| Uso de IA | Consultas por Jugador y día, y gasto del mes | Lo necesario para aplicar los límites |

Cada juego y cada cuenta llevan su **Plataforma**. Al añadir otra, no hay que cambiar el resto del modelo. Reconocer que un juego de Steam y uno de Xbox son el mismo queda para esa fase.

## Riesgos

| Riesgo | Qué hacemos |
|---|---|
| La búsqueda por etiquetas y la consulta en lote de Steam funcionan, pero no sabemos si Valve las garantiza | Aislarlas en un solo módulo y guardar copias. Si fallan, **Ya lo tienes** sigue funcionando |
| Alguien intenta agotar el presupuesto | Entrar con Steam, límite diario y tope mensual propio |
| Un fallo en nuestro contador deja pasar más gasto del previsto | Fijar también un límite de gasto en Claude Console y no activar la recarga automática |
| Los **Motivos** inventan datos | Dar datos reales en los **Candidatos** y pedir que no se citen cifras que no estén ahí |
| La duración no aparece en los datos de Steam que revisamos, así que "algo corto" es una estimación de la IA | No mostrar horas de duración. Evaluar una fuente especializada más adelante |
| Supabase [pausa los proyectos gratuitos](https://supabase.com/pricing) tras una semana sin actividad y no les hace copias de seguridad | Que entrar y ver la **Biblioteca** funcionen aunque la base de datos no responda. Decidir antes de publicar cómo evitar la pausa |
| La IA elegida deja de estar disponible o sale cara | Elegir el modelo por configuración y aislar al proveedor en un solo módulo |

## Obligaciones con Steam

Según los [términos de la API](https://steamcommunity.com/dev/apiterms):

- Publicar una política de privacidad que diga qué datos se guardan y en qué países.
- Consultar los datos de una persona solo cuando ella lo pide.
- No aparentar relación con Valve.
- No pasar de 100,000 llamadas al día.

## Comprobaciones pendientes

- Confirmar que llegan también los minutos recientes y la última vez que se jugó. Que aparecen todos los juegos ya se comprobó con una cuenta real.
- Con una cuenta que oculte solo su tiempo de juego: ver qué responde Steam, para no mostrar todo como **Sin jugar**.
- Con una biblioteca real: medir la calidad de los **Motivos** en español, el tiempo y el costo de Claude Haiku 5.5 con distintos niveles de esfuerzo.
- Confirmar qué avisos de contenido de Steam corresponden a contenido sexual explícito.
