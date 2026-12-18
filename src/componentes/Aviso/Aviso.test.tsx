import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Aviso } from "./Aviso";

test("solo interrumpe al lector de pantalla si bloquea", () => {
  render(<><Aviso tipo="informa">Steam no responde.</Aviso><Aviso tipo="bloquea">Tu perfil es privado.</Aviso></>);
  expect(screen.getByRole("status").textContent).toBe("Steam no responde.");
  expect(screen.getByRole("alert").textContent).toBe("Tu perfil es privado.");
});
