# Producto

Estado: definido, salvo las propuestas por confirmar. Están programadas las pantallas, la entrada con Steam, la **Biblioteca**, la **Demo**, las **Recomendaciones** y el borrado de datos. Está publicada. Última actualización: 19 de diciembre de 2026.

Los términos en negrita están definidos en el [glosario](../GLOSSARY.md).

## Qué es

Una página donde un **Jugador** entra con Steam, ve su **Biblioteca** y, si quiere, pide a un agente de IA que le recomiende qué jugar. Es un proyecto personal o de portafolio, abierto al público y gratuito.

## Qué puede hacer el Jugador

1. **Probar la Demo** sin cuenta, desde la pantalla de bienvenida: una biblioteca y recomendaciones de ejemplo ya preparadas, que no gastan IA.
2. **Entrar con Steam.**
3. **Ver su Biblioteca**, con buscador y filtro por estado: **Sin jugar**, **Apenas probado** y **Jugado**.
4. **Pedir Recomendaciones** con un botón y, si quiere, con un **Ajuste** como "algo de terror". Las recibe en dos secciones, cada juego con su **Motivo**:
   - **Ya lo tienes**
   - **Por descubrir**, con precio y enlace a Steam
5. **Descartar** un juego con "no me interesa", para que no se le vuelva a recomendar.
6. **Borrar sus datos.**

## Fuera de la primera versión

- Epic Games, PlayStation y Xbox ([ADR 0001](adr/0001-solo-steam-en-la-primera-version.md)).
- Un chat con el agente.
- Ver la biblioteca de otras personas.
- Historial completo de consultas y de horas jugadas.
- Cobros o publicidad.

## Situaciones especiales

| Situación | Qué hace la página |
|---|---|
| Perfil o detalles de juegos privados | Explica cómo hacerlos públicos y ofrece reintentar |
| Biblioteca pública, pero vacía | Lo explica y ofrece la **Demo** |
| Muy pocos juegos **Jugados** para conocer sus **Gustos** | Pide un **Ajuste** antes de recomendar |
| Ningún juego **Sin jugar** ni **Apenas probado** | Muestra solo **Por descubrir** |
| Menos de 5 buenas opciones en una sección | Muestra las que haya, sin rellenar |
| Límite diario del Jugador alcanzado | Indica cuándo podrá volver a pedir |
| La IA no entiende el **Ajuste** | Invita a escribirlo de otra forma, sin gastar una consulta del límite diario |
| Una **Consulta** falla | No gasta el límite diario, pero solo se puede intentar 15 veces al día |
| Parte gratuita del día agotada, o la IA no responde | Pausa las recomendaciones; la **Biblioteca** y las últimas recomendaciones siguen disponibles |
| Steam no responde | Muestra la última copia de la **Biblioteca**, con su fecha |

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Público | Personal o de portafolio, abierto a cualquiera |
| Acceso | Entrar con Steam ([ADR 0002](adr/0002-entrar-con-steam.md)) |
| Interacción con la IA | Un botón y un campo de **Ajuste** |
| Primera pantalla | Bienvenida, con el botón oficial de Steam y un ejemplo |
| Al elegir un juego de la **Biblioteca** | Se abre en Steam |
| Nombre | Game Recommender, por ahora |
| Idiomas | Español e inglés. Se abre en el del navegador y se puede cambiar en cualquier página. Los **Motivos** ya escritos no se traducen |
| Presentación | **Biblioteca** en una cuadrícula larga. **Recomendaciones** en carrusel, en dos secciones separadas |
| Juegos nuevos | La página busca **Candidatos** y la IA elige ([ADR 0003](adr/0003-la-pagina-busca-candidatos-y-la-ia-elige.md)) |
| IA | Gemma 4 26B en Cloudflare Workers AI, plan gratuito ([ADR 0005](adr/0005-cloudflare-workers-ai-para-la-muestra.md)) |
| Costo de la IA | Ninguno, dentro de la parte gratuita |
| Límites de uso | 5 **Consultas** al día por **Jugador** y, entre todos, la parte gratuita diaria de Cloudflare |
| Datos guardados | Últimas **Recomendaciones** y **Descartados** |
| Tecnología | Next.js con TypeScript en Vercel, y Supabase como base de datos |

## Propuestas por confirmar

No se han discutido a fondo. Se aplican salvo que se indique otra cosa.

- Biblioteca ordenada por horas jugadas.
- Hasta 5 **Recomendaciones** por sección.
- La copia de la **Biblioteca** dura 24 horas, con un botón para actualizarla antes.
- Se guardan las 10 últimas consultas de cada **Jugador**.
- Los datos de quien no entra en 12 meses se borran.
- El software, las bandas sonoras y demás contenido que no es un juego no aparece en la **Biblioteca**.

## Protección de menores

Steam admite cuentas [desde los 13 años](https://store.steampowered.com/subscriber_agreement/), así que la página debe ser adecuada para ellos:

- Avisa de que las **Recomendaciones** las hace una IA.
- No recomienda juegos con contenido sexual explícito, en ninguna de las dos secciones.
- Muestra los avisos de contenido que Steam publica de cada juego.
- Guarda los datos mínimos, permite borrarlos y lo explica en `/privacidad`.

Pendiente: antes de promocionar la página, revisar qué exigen las leyes de protección de menores y de datos en los países a los que se dirija la página.

## Diseño

Está en la [guía de estilos](guia-de-estilos.md).
