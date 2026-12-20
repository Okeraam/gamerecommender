# Claude Haiku 5.5 como IA del recomendador

**Estado:** reemplazado por el [ADR 0005](0005-cloudflare-workers-ai-para-la-muestra.md).

El recomendador usa Claude Haiku 5.5. Gemini salía gratis con los créditos de Google AI Pro, pero sus términos prohíben usarlo en sitios a los que probablemente entren menores de 18 años, y esta página trata de videojuegos y está abierta al público. Preferimos pagar alrededor de 1 USD por cada 300 consultas a limitar la página a adultos.

## Considered Options

- **Gemini con confirmación de mayoría de edad**: gratis hasta unas 900 consultas al mes, pero confirmar la edad no garantiza cumplir los términos.
- **GPT-6 Luna**: mismo precio que Haiku. OpenAI recomienda sus modelos más avanzados, que son más caros, cuando hay usuarios menores.
- **Carina 60B y Qwen3.7 Flash**: más baratos por unos centavos al mes. No revisamos su calidad en español ni sus condiciones sobre menores.

## Consequences

- Hay que avisar de que las recomendaciones las hace una IA y proteger a los menores que usen la página.
- Los créditos de Google AI Pro no se aprovechan.
- El modelo se elige por configuración. Cambiar de proveedor obliga a revisar de nuevo sus condiciones de edad.
