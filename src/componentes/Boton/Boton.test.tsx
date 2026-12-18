import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FormEvent } from "react";
import { expect, test, vi } from "vitest";
import { Boton } from "./Boton";
import { EnlaceBoton } from "./EnlaceBoton";

const alEnviar = () => vi.fn((evento: FormEvent) => evento.preventDefault());

test("no envía el formulario si no se le pide", async () => {
  const enviar = alEnviar();
  render(<form onSubmit={enviar}><Boton>Cancelar</Boton></form>);
  await userEvent.click(screen.getByRole("button"));
  expect(enviar).not.toHaveBeenCalled();
});

test("envía el formulario con type submit", async () => {
  const enviar = alEnviar();
  render(<form onSubmit={enviar}><Boton type="submit">Recomendar</Boton></form>);
  await userEvent.click(screen.getByRole("button"));
  expect(enviar).toHaveBeenCalledOnce();
});

test("mientras trabaja no se puede volver a pulsar, ni con Enter desde el campo", async () => {
  const enviar = alEnviar();
  const pulsar = vi.fn();
  render(
    <form onSubmit={enviar}>
      <input aria-label="Ajuste" />
      <Boton type="submit" trabajando onClick={pulsar}>Buscando</Boton>
    </form>,
  );
  await userEvent.click(screen.getByRole("button"));
  await userEvent.type(screen.getByRole("textbox"), "terror{Enter}");
  expect(pulsar).not.toHaveBeenCalled();
  expect(enviar).not.toHaveBeenCalled();
});

test("mientras trabaja conserva el foco del teclado", () => {
  const { rerender } = render(<Boton>Recomendar</Boton>);
  const boton = screen.getByRole("button");
  boton.focus();
  rerender(<Boton trabajando>Buscando</Boton>);
  expect(document.activeElement).toBe(boton);
  expect(boton.getAttribute("aria-disabled")).toBe("true");
});

test("un enlace que abre otra pestaña lo avisa y no comparte la página de origen", () => {
  render(<EnlaceBoton href="https://store.steampowered.com/app/504230" nuevaPestana>Abrir en Steam</EnlaceBoton>);
  const enlace = screen.getByRole("link", { name: "Abrir en Steam (en otra pestaña)" });
  expect(enlace.getAttribute("target")).toBe("_blank");
  expect(enlace.getAttribute("rel")).toBe("noopener");
});

test("un enlace de la propia página no abre otra pestaña", () => {
  render(<EnlaceBoton href="/ejemplo" variante="texto">Ver un ejemplo</EnlaceBoton>);
  expect(screen.getByRole("link", { name: "Ver un ejemplo" }).hasAttribute("target")).toBe(false);
});
