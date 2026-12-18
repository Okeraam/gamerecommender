# Solo Steam en la primera versión

La idea original incluye Epic Games, PlayStation y Xbox, pero la primera versión solo conecta Steam, porque es la única de las cuatro con una API pública y documentada que permite leer la biblioteca de un jugador. El modelo de datos distingue la plataforma de cada juego desde el inicio, para poder añadir otras sin rehacerlo.

## Considered Options

- **Epic Games**: no encontramos una API oficial para leer la biblioteca, solo clientes no oficiales que usan endpoints internos.
- **PlayStation**: la librería `psn-api` no es oficial y requiere un token que equivale a la contraseña del jugador.
- **Xbox**: es viable con OpenXBL, un servicio ajeno a Microsoft con 150 consultas gratuitas por hora. Es la candidata más realista para ser la segunda plataforma.
- **Captura manual de juegos de otras plataformas**: descartada en la primera versión por el trabajo que le deja al jugador.
