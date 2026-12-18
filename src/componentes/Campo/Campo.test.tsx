import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Campo } from "./Campo";

const descripcion = (campo: HTMLElement) => document.getElementById(campo.getAttribute("aria-describedby")!)?.textContent;

test("une el campo con su nombre y su ayuda", () => {
  render(<Campo nombre="¿Qué te gustaría jugar?" ayuda="Te quedan 4 consultas hoy." />);
  const campo = screen.getByRole("textbox", { name: "¿Qué te gustaría jugar?" });
  expect(descripcion(campo)).toBe("Te quedan 4 consultas hoy.");
  expect(campo.hasAttribute("aria-invalid")).toBe(false);
});

test("el error ocupa el lugar de la ayuda y marca el campo", () => {
  render(<Campo nombre="Ajuste" ayuda="Te quedan 4 consultas hoy." error="Escríbelo de otra forma." />);
  const campo = screen.getByRole("textbox", { name: "Ajuste" });
  expect(campo.getAttribute("aria-invalid")).toBe("true");
  expect(descripcion(campo)).toBe("Escríbelo de otra forma.");
  expect(screen.queryByText("Te quedan 4 consultas hoy.")).toBeNull();
});

test("el error aparece en una zona que ya estaba en la página, para que se anuncie", () => {
  const { rerender } = render(<Campo nombre="Ajuste" ayuda="Te quedan 4 consultas hoy." />);
  const zona = screen.getByText("Te quedan 4 consultas hoy.");
  rerender(<Campo nombre="Ajuste" ayuda="Te quedan 4 consultas hoy." error="Escríbelo de otra forma." />);
  expect(zona.textContent).toBe("Escríbelo de otra forma.");
  expect(zona.getAttribute("aria-live")).toBe("polite");
});
