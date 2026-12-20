# Guía de estilos

Estado: cerrada. Última actualización: 20 de diciembre de 2026. En el menú y en la bienvenida manda esta guía: el prototipo conserva la versión anterior.

Esta guía es la base de los componentes atómicos, que están en [`src/componentes`](../src/componentes/). Los términos en negrita están definidos en el [glosario](../GLOSSARY.md).

Se puede ver en el prototipo, que no es código de la aplicación:

- [Página](../prototipo/index.html): bienvenida, ejemplo y con sesión.
- [Componentes](../prototipo/componentes.html): cada pieza con sus estados.

## Principios

1. **El color es de los juegos.** La interfaz es blanca, gris y negra. La única excepción es el rojo de los errores y del borrado.
2. **Un solo fondo para los juegos.** Las **Recomendaciones** y la **Biblioteca** comparten el mismo negro, sin cajas ni líneas; se separan con espacio. Solo el menú es un panel aparte, algo más claro.
3. **El color se gana jugando.** La portada de un juego **Sin jugar** está en gris, la de uno **Apenas probado** recupera parte del color y la de uno **Jugado** lo tiene completo.
4. **Un solo momento grande.** La imagen del juego recomendado es lo único que ocupa toda la pantalla.
5. **El movimiento no hace esperar.** Es expresivo en las **Recomendaciones** y las portadas. Filtrar y buscar en la **Biblioteca** es inmediato.

## Decidido

| Tema | Decisión |
|---|---|
| Nombre | Game Recommender, por ahora |
| Carácter | Sobrio, pero no plano: las portadas dan vida también al menú |
| Tema | Solo oscuro, sobre negro puro |
| Letra | DM Sans |
| Botones y selección | Blanco |
| Esquinas | Ligeramente redondeadas, 6 px |
| Menú | Panel lateral. Cada filtro por estado lleva una portada, su total y una barra |
| **Biblioteca** | Cuadrícula larga que se recorre hacia abajo, sin cambiar de página |
| Portadas | Medianas: 6 por fila en una pantalla de 1440 px |
| Bajo cada portada | Nombre y horas |
| De gris a color | En tres pasos |
| Al elegir una portada | Abre el juego en Steam, en otra pestaña |
| **Recomendaciones** | Carrusel arriba de la **Biblioteca**, con la imagen del juego de fondo. Nunca avanza solo |
| Movimiento | Expresivo |
| Espera mientras la IA elige | Desfile de portadas |
| Juego sin imagen panorámica | Su portada, ampliada y desenfocada |
| Espacio | Amplio |
| Antes de entrar con Steam | Pantalla de bienvenida |
| Botón para entrar | El oficial de Steam, sin modificar |
| Dispositivos | Primero computadora, bien adaptada a celular |

## Color

| Nombre | Valor | Uso | Contraste sobre negro |
|---|---|---|---|
| Negro | `#000000` | Fondo | No aplica |
| Blanco | `#FFFFFF` | Texto principal, botón principal, foco | 21 |
| Texto claro | `#E6E6E6` | Texto sobre imágenes | 16.8 |
| Texto secundario | `#B0B0B0` | Horas, menú, textos de ejemplo | 9.7 |
| Texto de apoyo | `#8A8A8A` | Números y elementos desactivados, solo sobre negro | 6.1 |
| Borde | Blanco al 42 % | Campos y botón con borde | 3.9 |
| Borde tenue | Blanco al 14 % | Contorno de las portadas, para que las negras no se pierdan | Decorativo |
| Velo | Blanco al 10 % | Elemento elegido y buscador | No aplica |
| Velo fuerte | Blanco al 16 % | Cursor encima y botones desactivados | No aplica |
| Sombra | Negro al 60 % | Fondo de campos y flechas sobre una imagen | No aplica |
| Hueco | `#1A1A1A` | Portada que carga y avisos | No aplica |
| Panel | De `#1C1C1C` a `#101010` | Fondo del menú en computadora | No aplica |
| Rojo | `#FF7A6B` | Solo errores y borrado | 8.2 |

### Estados de los controles

| Control | Cursor | Presionado |
|---|---|---|
| Botón principal | `#D9D9D9` | `#BFBFBF` |
| Botón con borde | Borde blanco | Borde blanco y velo fuerte |
| Botón de borrado | Fondo rojo y texto negro | `#E0604F` |
| Botón de texto | Blanco y subrayado | Texto secundario y subrayado |
| Botón de icono | Velo fuerte | Blanco al 28 % |
| Campo | Borde blanco al 70 % | No aplica |

### Portadas

| Estado del juego | Color | Brillo |
|---|---|---|
| **Sin jugar** | 0 % | 72 % |
| **Apenas probado** | 40 % | 83 % |
| **Jugado** | 100 % | 100 % |

Al pasar el cursor o llegar con el teclado, cualquier portada se ve a todo color.

El color nunca es la única señal, porque hay portadas que ya son casi grises, como las de Skyrim, Undertale o Control, y no todas las personas distinguen bien la diferencia. Por eso debajo siempre están las horas o "Sin jugar".

### Imagen de fondo

El fondo siempre debe verse nítido. Para elegir la imagen:

1. La panorámica grande, si el juego la tiene.
2. Si no, la panorámica normal, sin reducirla ni bajarle la calidad.
3. Si tampoco existe, la portada ampliada y desenfocada. Es el único caso en que el desenfoque es a propósito.

- Se carga en dos pasos: primero la portada, que el carrusel ya descargó, ampliada y desenfocada; enseguida, encima, la panorámica nítida. Así el cambio de juego no espera a la descarga.
- La imagen del siguiente juego del carrusel se prepara por adelantado.
- En computadora, la imagen que queda a la vista nunca mide menos de 1920 px de ancho.
- La página usa las imágenes de Steam tal como las da. En celular basta la de 1920 px. El prototipo lleva copias en formato AVIF, de unos 175 KB de media.

### Texto sobre imágenes

La imagen de fondo cambia con cada juego y algunas son casi blancas, como la de Spiritfarer. El texto nunca depende de que la imagen sea oscura:

- Detrás de cualquier texto hay un velo negro del 66 % como mínimo. Con una imagen totalmente blanca, el texto claro queda en 5.8 de contraste y el blanco en 7.3. El mínimo recomendado es 4.5.
- Sobre la imagen solo se usan el blanco y el texto claro. Los grises se reservan para el fondo negro y el menú, donde el velo es más oscuro.
- Los errores que caen sobre la imagen llevan el texto claro y un icono. El rojo queda en el borde del campo, porque como texto no se leería.
- En computadora, el velo se aclara hacia la derecha, donde no hay texto. En celular cubre todo el ancho.

## Letra

DM Sans, en tres pesos: 400 para leer, 500 para títulos y 600 para botones y lo elegido.

| Uso | Tamaño | Alto de línea | Peso |
|---|---|---|---|
| Nombre del juego destacado | De 34 a 56 px, según la pantalla | 1.05 | 500 |
| Título de sección | 28 px | 1.2 | 500 |
| **Motivo** | 18 px | 1.5 | 400 |
| Base: botones, menú, pestañas, campos | 16 px | 1.5 | 400 o 600 |
| Apoyo: nombre bajo la portada, datos, ayudas | 14 px | 1.4 | 400 |
| Dato: horas | 13 px | 1.4 | 400 |

- Los tamaños se escriben en `rem`, para respetar el tamaño de letra que cada persona tenga configurado.
- Los campos nunca bajan de 16 px; con menos, el iPhone acerca la pantalla al escribir.
- Los números usan cifras del mismo ancho, para que queden alineados.
- Los textos empiezan con mayúscula y siguen en minúscula. No hay etiquetas todas en mayúsculas.

## Espacio y medidas

Escala: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 72 y 96 px. No se usan valores intermedios entre componentes.

| Separación | Computadora | Celular |
|---|---|---|
| Entre el formulario y las **Recomendaciones** | 56 px | 32 px |
| Entre las **Recomendaciones** y la **Biblioteca** | 72 px | 48 px |
| Entre las pestañas y el nombre del juego | 28 px | 28 px |
| Entre el texto del juego y el carrusel | 32 px | 32 px |
| Entre filas de portadas | 28 px | 20 px |
| Entre columnas de portadas | 20 px | 12 px |
| Entre portadas del carrusel | 16 px | 16 px |
| Al final de la página | 96 px | 72 px |

| Medida | Computadora | Celular |
|---|---|---|
| Menú | 264 px de ancho, con 12 px de aire alrededor | Fila arriba, se desliza de lado |
| Margen del contenido | 28 px a la izquierda y 48 px a la derecha | 20 px a cada lado |
| Ancho máximo del texto destacado | 520 px | Todo el ancho |
| Portada de la **Biblioteca** | 164 px como mínimo | 96 px como mínimo |
| Portada del carrusel | 116 px; la elegida, 148 px | 96 px; la elegida, 120 px |
| Alto de botones y campos | 44 px | 48 px en pantallas táctiles |

- Todas las portadas mantienen la proporción 2:3.
- Esquinas de 6 px en portadas, botones, campos y avisos. Lo único circular es la foto de la cuenta.
- No se usan sombras para dar profundidad.

## Iconos

De línea, con 1.5 px de trazo y 20 px de tamaño. Se propone la familia [Lucide](https://lucide.dev), gratuita y de código abierto.

Hay doce: buscar, anterior, siguiente, cerrar, actualizar, borrar, informar, error, salir, idioma, pausar y reanudar. Un botón que solo tenga un icono lleva un nombre para lectores de pantalla.

## Movimiento

| Uso | Duración |
|---|---|
| Color de botones y menú | 120 ms |
| Portada que crece, en la **Biblioteca** o en el carrusel | 260 ms |
| Texto del juego destacado | 360 ms |
| Portada de gris a color | 420 ms |
| Cambio de la imagen de fondo | 900 ms |

La curva es `cubic-bezier(.2, .7, .2, 1)`: arranca rápido y frena suave.

- **Espera:** mientras la IA elige, la imagen de fondo se apaga y las portadas de la **Biblioteca** pasan en gris. Al llegar la respuesta, frenan sobre las elegidas, que recuperan el color. Se mueven 5 segundos como máximo; si la IA tarda más, quedan quietas. Se cargan antes de moverse, para que no arranquen a tirones.
- **Bienvenida:** las columnas de portadas suben y bajan sin fin, despacio: cada vuelta dura entre 76 y 108 segundos. Como se mueve sola, un botón la detiene.
- **Biblioteca:** la portada crece un 5 % y recupera el color. Filtrar no se anima; si la **Biblioteca** no está a la vista, la página va a su inicio, para que se note el cambio.
- **Carrusel:** la portada elegida crece y el texto entra desde el lado hacia el que se avanza.
- **Imagen de fondo:** aparece fundiéndose, mientras se aleja un 6 %.
- **Botones:** se encogen un 3 % al presionarlos.
- **Reducir movimiento:** si la persona lo pidió en su equipo, nada crece, se desliza ni gira, y en la espera las portadas están quietas. Los cambios de color se mantienen. Las portadas de la bienvenida quedan quietas y sin botón.
- **Destellos:** nada parpadea más de tres veces por segundo.

## Componentes atómicos

| Componente | Variantes | Estados |
|---|---|---|
| Botón principal | Con texto | Normal, cursor, presionado, teclado, desactivado, trabajando |
| Botón con borde | Con texto; de borrado, en rojo | Normal, cursor, presionado, teclado, desactivado |
| Botón de texto | | Normal, cursor, presionado, teclado, desactivado |
| Botón de icono | | Normal, cursor, presionado, teclado, desactivado |
| Botón de Steam | | Normal, cursor, teclado |
| Campo de **Ajuste** | | Vacío, cursor, escribiendo, con error, sin consultas |
| Buscador | | Vacío, cursor, escribiendo |
| Filtro del menú | Con una portada, con mosaico de cuatro | Normal, cursor, elegido, teclado |
| Pestaña | | Normal, cursor, elegida, teclado |
| Portada | **Biblioteca**, carrusel | Tres estados de juego, cursor, teclado, cargando, sin portada, elegida |
| Dato | Precio, reseñas, aviso de contenido | Normal |
| Aviso | Informa, bloquea | Normal |
| Cuenta | Con nombre, solo inicial | Normal |
| Cambio de idioma | | Normal, cursor, teclado |
| Icono | Los doce de arriba | Normal |

Reglas comunes:

- Solo hay un botón principal por zona.
- El foco del teclado es un contorno blanco de 2 px, separado 3 px. Nunca se quita.
- Cada estado cambia algo distinto, para que se puedan combinar: el cursor cambia el tono, presionar encoge y el teclado añade el contorno.
- Si un botón está trabajando, conserva su sitio y cambia su texto. No se puede volver a pulsar.
- Un error dice qué pasó y cómo seguir, sin culpar ni disculparse.
- Cada campo tiene su nombre visible encima. El texto de ejemplo no lo sustituye. El buscador es la excepción: lo explica su icono, y lleva el nombre para lectores de pantalla.
- Elegir un filtro o una pestaña no mueve lo que tiene al lado, aunque el texto pase a negrita.
- Mientras una portada carga se ve el hueco gris. Si falla, aparece el nombre del juego.

Con ellos se arman el menú, el carrusel, la cuadrícula, el formulario de **Ajuste**, el menú de la cuenta y la confirmación de borrado.

## Celular

- El menú pasa arriba: nombre, cambio de idioma y cuenta en una fila, y los filtros debajo, deslizables.
- El carrusel se mueve con el dedo, sin flechas.
- La **Biblioteca** muestra 3 portadas por fila en un celular de 360 o 390 px.
- El velo cubre todo el ancho de la imagen.

## Pantallas

### Bienvenida

Un muro de portadas, en color y en gris como la propia **Biblioteca**, se mueve en columnas: unas suben y otras bajan. En computadora son seis y en celular, cuatro. El velo no baja del 66 % detrás del texto, porque cualquier portada puede pasar por ahí. Abajo a la derecha, un botón detiene el movimiento. A un lado está el texto: "Tu próximo juego quizá ya es tuyo", una explicación breve, el botón de Steam y "Ver un ejemplo" como botón de texto. Abajo se aclara que es un proyecto personal, sin relación con Valve ni con Steam, con un enlace a **Privacidad**.

El cambio de idioma va arriba, junto al nombre de la página, para que quede sobre el negro y no sobre las portadas. En las demás pantallas va al final del menú, encima de la cuenta. Dice el otro idioma con su propio nombre: "English" o "Español".

El botón de Steam es una imagen en inglés de 180 × 35 px. No se recorta, recolorea ni estira. Para que sea fácil de pulsar, su zona activa mide 44 px de alto, y su descripción para lectores de pantalla está en el idioma de la página.

### Ejemplo

Es la **Demo**. Se ve igual que la página con sesión, pero avisa de que la **Biblioteca** es un ejemplo y de que no gasta consultas. El botón de Steam ocupa el lugar de la cuenta.

### Con sesión

El menú, el formulario de **Ajuste**, las **Recomendaciones** y la **Biblioteca**, en ese orden. Al volver, se muestran las últimas **Recomendaciones**. Quien aún no ha pedido ninguna ve solo el formulario sobre la **Biblioteca**.

Mientras la IA elige, las portadas más jugadas esperan quietas y en gris. El desfile empieza cuando llega la respuesta. Si algo falla, el motivo aparece bajo el campo y se conserva lo que había.

Bajo el título de la **Biblioteca** va cuándo se leyó, con "Actualizar" al lado. En el menú, junto a la cuenta, el icono de salir.

Cada filtro del menú muestra la portada del juego más jugado de ese estado, con el color que le toca, y una barra con la parte de la **Biblioteca** que representa. "Todos" lleva un mosaico de cuatro. En celular son botones en fila, sin barra. En las pantallas sin filtros, el panel mide solo lo que ocupa su contenido.

Después del último juego van "Borrar mis datos" y "Privacidad", como botones de texto. El primero abre una ventana sobre un velo negro del 66 %, que dice qué se borra y ofrece "Cancelar", con el foco, y el botón de borrado. Si algo falla, lo dice ahí mismo.

### Privacidad

Solo texto, en una columna de 66 caracteres como máximo. Los enlaces dentro de un texto van subrayados.

### Página que no existe

Lo dice en una frase y ofrece volver al inicio.

## Referencias

Cuatro capturas elegidas por el dueño. Se toma lo mejor de cada una.

| Captura | Qué es | Qué aporta |
|---|---|---|
| 1 | Biblioteca de Steam rediseñada, con Skyrim | La imagen del juego ocupa el fondo y se funde con el negro. Título grande, pocos datos y carrusel con el juego activo destacado |
| 2 | Cuadrícula "All Games (125)" | Cuadrícula de portadas verticales, menú lateral con texto, total junto al título y portadas en gris según su estado |
| 3 | Lusaxweb | Interfaz en blanco y negro, texto pequeño y mucho aire |
| 4 | Playcloud | Negro puro, elemento destacado a gran tamaño y elemento activo del menú apenas marcado |

**No se toma:**

- Los números sobre cada imagen de la captura 3. Aquí no habría nada que numerar.
- El porcentaje de logros de la captura 1. No está entre los datos previstos para la primera versión.

## Imágenes disponibles en Steam

Muestra propia de 300 juegos, de los más conocidos a los menos conocidos:

| Imagen | Tamaño en un ejemplo | Juegos que la tienen | Uso |
|---|---|---|---|
| Portada vertical | 300 × 450 y 600 × 900 | 300 de 300 | **Biblioteca** y carrusel |
| Panorámica grande | 3840 × 1240 | 262 de 300, en otra muestra | Fondo del juego destacado |
| Panorámica | 1920 × 620 | 291 de 300 | Fondo en celular, y en computadora cuando no existe la grande |
| Cabecera horizontal | Sin medir | 300 de 300 | Sin uso previsto |
