# Cloudflare Workers AI para la muestra

Reemplaza al [ADR 0004](0004-claude-haiku-como-ia.md). El proyecto es una muestra y no justifica comprar créditos, así que el recomendador usa los modelos abiertos de Cloudflare Workers AI dentro de su parte gratuita: 10,000 neuronas al día. Al agotarse, Cloudflare responde con un error hasta las 00:00 UTC y no cobra nada, siempre que la cuenta siga en el plan gratuito. Aceptamos que los **Motivos** puedan salir peores que con Claude Haiku.

## Considered Options

- **Claude Haiku 5.5**: se esperan mejores **Motivos**, pero exige comprar al menos 5 USD. Es la alternativa si la calidad no basta.
- **OpenRouter gratis**: 50 peticiones al día, y las condiciones de privacidad pueden cambiar con cada modelo.
- **Groq gratis**: el límite publicado de 8,000 tokens por minuto no alcanza para una consulta de unos 15,000. No se confirmó que sea el del plan gratuito.
- **Gemini gratis**: prohíbe sitios a los que probablemente entren menores y puede usar lo enviado para mejorar sus productos.

## Consequences

- El límite total pasa a ser diario y compartido entre todos. El tope de 10 USD al mes deja de aplicarse mientras no haya un proveedor de pago.
- El modelo concreto se elige comparando varios con una biblioteca real. Con 12,000 tokens de entrada y 3,000 de salida, calculamos unas 50 consultas al día con Gemma 4 26B y unas 17 con gpt-oss-120b.
- Cloudflare no garantiza que la respuesta respete el esquema pedido: la página la valida siempre y reintenta una vez.
- Cloudflare dice que no entrena modelos con lo que recibe. No encontramos límites de edad en sus condiciones para desarrolladores, pero se mantienen las protecciones para menores.
