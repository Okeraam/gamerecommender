import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Cuenta } from "./Cuenta";

test.each([["jugador", "J"], ["  ñandú", "Ñ"], ["🎮 Ana", "🎮"]])("la inicial de «%s» es %s y no se lee dos veces", (nombre, inicial) => {
  render(<Cuenta nombre={nombre} />);
  expect(screen.getByText(inicial).getAttribute("aria-hidden")).toBe("true");
});

test("con solo la inicial a la vista, el nombre sigue disponible", () => {
  render(<Cuenta nombre="Ana" soloInicial />);
  expect(screen.getByText("Ana")).toBeTruthy();
});
