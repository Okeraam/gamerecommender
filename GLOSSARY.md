# Game Recommender

Página donde una persona ve los juegos que tiene y recibe sugerencias sobre qué jugar, a partir de lo que ya ha jugado.

## Language

### Personas y colecciones

**Jugador**:
La persona que entra a la página con su propia cuenta de una **Plataforma**.
_Avoid_: Usuario, cliente, perfil

**Plataforma**:
El servicio donde el **Jugador** tiene sus juegos. Hoy solo Steam.
_Avoid_: Tienda, consola, launcher

**Biblioteca**:
El conjunto de juegos que un **Jugador** tiene en sus **Plataformas**.
_Avoid_: Colección, catálogo, inventario

**Catálogo**:
Todos los juegos que existen en una **Plataforma**, los tenga o no el **Jugador**.
_Avoid_: Biblioteca, tienda

### Estado de un juego en la Biblioteca

**Sin jugar**:
Juego de la **Biblioteca** con 0 minutos jugados.
_Avoid_: Pendiente, backlog, nuevo

**Apenas probado**:
Juego de la **Biblioteca** con más de 0 minutos y menos de 2 horas jugadas.
_Avoid_: Abandonado, no jugado, empezado

**Jugado**:
Juego de la **Biblioteca** con 2 horas o más. No implica que esté terminado.
_Avoid_: Terminado, completado

### Recomendaciones

**Recomendador**:
El agente de IA que elige juegos para un **Jugador** y explica por qué. Solo actúa cuando el **Jugador** lo pide.
_Avoid_: Bot, asistente, chat

**Recomendación**:
Un juego sugerido por el **Recomendador**, siempre acompañado de su **Motivo**.
_Avoid_: Sugerencia, resultado

**Motivo**:
La explicación de por qué una **Recomendación** encaja con ese **Jugador** en concreto.
_Avoid_: Descripción, reseña

**Ajuste**:
Texto libre y opcional con el que el **Jugador** orienta las **Recomendaciones**, como "algo corto para hoy".
_Avoid_: Prompt, mensaje, filtro

**Ya lo tienes**:
Grupo de **Recomendaciones** de juegos de la **Biblioteca** que están **Sin jugar** o **Apenas probado**.
_Avoid_: Backlog, pendientes

**Por descubrir**:
Grupo de **Recomendaciones** de juegos del **Catálogo** que no están en la **Biblioteca**.
_Avoid_: Nuevos, para comprar

**Gustos**:
Lo que el **Jugador** suele disfrutar, deducido de los juegos a los que dedica más horas.
_Avoid_: Perfil, preferencias

**Candidato**:
Juego que cumple las condiciones para ser recomendado, pero que el **Recomendador** todavía no ha elegido.
_Avoid_: Opción, resultado

**Consulta**:
Cada vez que el **Jugador** pide **Recomendaciones**, con o sin **Ajuste**.
_Avoid_: Petición, búsqueda, sesión

**Descartado**:
Juego que el **Jugador** marcó como "no me interesa" y que no se le vuelve a recomendar.
_Avoid_: Bloqueado, oculto, eliminado

**Demo**:
Recorrido sin cuenta, con una **Biblioteca** y unas **Recomendaciones** de ejemplo ya preparadas.
_Avoid_: Prueba, modo invitado

## En inglés

Cómo se llama cada término en la página en inglés. Los que no aparecen aquí no se muestran.

| Término | En inglés |
|---|---|
| **Biblioteca** | Library |
| **Sin jugar** | Unplayed |
| **Apenas probado** | Barely played |
| **Jugado** | Played |
| **Recomendación** | Recommendation |
| **Ya lo tienes** | Already yours |
| **Por descubrir** | To discover |
| **Consulta** | Request |
| **Descartado** | Not interested |
| **Demo** | Example |
