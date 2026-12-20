import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { BIBLIOTECA_DE_EJEMPLO } from "@/juegos/ejemplo";
import { Muro } from "./Muro";

test("las portadas se pueden detener y volver a mover", async () => {
  const { container } = render(<Muro juegos={BIBLIOTECA_DE_EJEMPLO} />);
  const detenido = () => container.querySelector("[data-quieto]") !== null;
  expect(detenido()).toBe(false);
  await userEvent.click(screen.getByRole("button", { name: "Detener las portadas" }));
  expect(detenido()).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Mover las portadas" }));
  expect(detenido()).toBe(false);
});
