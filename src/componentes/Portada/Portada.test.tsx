import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PortadaDeBiblioteca } from "./PortadaDeBiblioteca";
import { PortadaDeCarrusel } from "./PortadaDeCarrusel";

const imagen = { normal: "/celeste.jpg", grande: "/celeste_2x.jpg" };

test("en la biblioteca, enlaza a Steam y dice el nombre y lo jugado", () => {
  render(<PortadaDeBiblioteca nombre="Celeste" minutos={0} imagen={imagen} enlace="https://store.steampowered.com/app/504230" />);
  const enlace = screen.getByRole("link", { name: "Celeste Sin jugar (abre Steam en otra pestaña)" });
  expect(enlace.getAttribute("href")).toBe("https://store.steampowered.com/app/504230");
  expect(enlace.getAttribute("target")).toBe("_blank");
  expect(enlace.getAttribute("rel")).toBe("noopener");
});

test.each([[0, "sin-jugar"], [42, "apenas-probado"], [10_080, "jugado"]])("con %i minutos, la portada se ve como %s", (minutos, estado) => {
  const { container } = render(<PortadaDeBiblioteca nombre="Celeste" minutos={minutos} imagen={imagen} enlace="#" />);
  expect(container.querySelector("[data-estado]")?.getAttribute("data-estado")).toBe(estado);
});

test("ofrece la portada grande para pantallas de alta densidad, y no la inventa si no existe", () => {
  const { container, rerender } = render(<PortadaDeBiblioteca nombre="Celeste" minutos={0} imagen={imagen} enlace="#" />);
  expect(container.querySelector("img")?.getAttribute("srcset")).toBe("/celeste.jpg 300w, /celeste_2x.jpg 600w");
  rerender(<PortadaDeBiblioteca nombre="Celeste" minutos={0} imagen={{ normal: "/celeste.jpg" }} enlace="#" />);
  expect(container.querySelector("img")?.hasAttribute("srcset")).toBe(false);
});

test("si la imagen falla, pone el nombre en su lugar y vuelve a intentarlo con otra imagen", () => {
  const { container, rerender } = render(<PortadaDeCarrusel nombre="Celeste" imagen={imagen} posicion={1} total={1} elegida />);
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
  expect(screen.getByText("Celeste")).toBeTruthy();
  rerender(<PortadaDeCarrusel nombre="Celeste" imagen={{ normal: "/otra.jpg" }} posicion={1} total={1} elegida />);
  expect(container.querySelector("img")?.getAttribute("src")).toBe("/otra.jpg");
});

test("en el carrusel, dice su posición y cuál está elegida", () => {
  render(
    <>
      <PortadaDeCarrusel nombre="Balatro" imagen={imagen} posicion={1} total={2} elegida />
      <PortadaDeCarrusel nombre="Tunic" imagen={imagen} posicion={2} total={2} elegida={false} />
    </>,
  );
  expect(screen.getByRole("button", { name: "Balatro, 1 de 2" }).getAttribute("aria-current")).toBe("true");
  expect(screen.getByRole("button", { name: "Tunic, 2 de 2" }).hasAttribute("aria-current")).toBe(false);
});
