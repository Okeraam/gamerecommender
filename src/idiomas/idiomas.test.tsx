import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { CambioDeIdioma } from "@/componentes/CambioDeIdioma/CambioDeIdioma";
import { ProveedorDeIdioma } from "./contexto";
import { en } from "./en";
import { es } from "./es";
import { comoIdioma, PREFIERE_INGLES, ruta } from "./idiomas";

afterEach(() => { document.cookie = "idioma=; path=/; max-age=0"; });

test.each([
  ["en-US,en;q=0.9", true],
  ["en", true],
  ["en-GB,en;q=0.9,es;q=0.8", true],
  ["fr-FR,fr;q=0.9,en;q=0.8,es;q=0.7", true],
  ["de", true],
  ["es-MX,es;q=0.9,en;q=0.8", false],
  ["es", false],
  ["es-419,es;q=0.9", false],
  ["fr-FR,fr;q=0.9,es;q=0.8,en;q=0.7", false],
  ["pt-BR,es;q=0.5", false],
  ["*", false],
])("con «%s», ¿prefiere el inglés? %s", (cabecera, esperado) => {
  // Así compara Next.js los valores de `has`.
  expect(new RegExp(`^${PREFIERE_INGLES}$`).test(cabecera)).toBe(esperado);
});

test("lo que no se reconoce es español", () => {
  expect(["en", "es", "fr", "EN", null, undefined, {}].map(comoIdioma)).toEqual(["en", "es", "es", "es", "es", "es", "es"]);
});

test("el cambio de idioma lleva a la misma página y recuerda la elección", async () => {
  const { rerender } = render(<CambioDeIdioma pagina="privacidad" />);
  const ingles = screen.getByRole("link", { name: "English" });
  expect(ingles.getAttribute("href")).toBe("/en/privacy");
  ingles.addEventListener("click", (evento) => evento.preventDefault());
  await userEvent.click(ingles);
  expect(document.cookie).toContain("idioma=en");
  rerender(<ProveedorDeIdioma idioma="en"><CambioDeIdioma pagina="inicio" /></ProveedorDeIdioma>);
  expect(screen.getByRole("link", { name: "Español" }).getAttribute("href")).toBe(ruta("inicio", "es"));
});

/** Todos los textos, con los que se calculan ya calculados. */
function textos(valor: unknown, camino = ""): [string, string][] {
  if (typeof valor === "string") return [[camino, valor]];
  if (typeof valor === "function") return textos(camino.endsWith("avisoDeSteam") ? valor(["x"]) : valor(2, 2, 2), camino);
  return Object.entries(valor as object).flatMap(([clave, dentro]) => textos(dentro, `${camino}.${clave}`));
}

test("los dos idiomas tienen los mismos textos, y ninguno quedó vacío o sin traducir", () => {
  const [espanol, ingles] = [textos(es), textos(en)];
  expect(ingles.map(([camino]) => camino)).toEqual(espanol.map(([camino]) => camino));
  expect([...espanol, ...ingles].filter(([, texto]) => !texto.trim())).toEqual([]);
  expect(ingles.filter(([camino, texto], i) => texto === espanol[i][1] && camino !== ".numero")).toEqual([]);
  expect(ingles.filter(([, texto]) => /[áéíóúñ¿¡]/i.test(texto))).toEqual([]);
});
