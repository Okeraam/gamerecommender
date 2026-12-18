import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Pestana } from "./Pestana";

test("dice si está elegida", () => {
  render(<><Pestana nombre="Ya lo tienes" elegida /><Pestana nombre="Por descubrir" elegida={false} /></>);
  expect(screen.getByRole("button", { name: "Ya lo tienes" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Por descubrir" }).getAttribute("aria-pressed")).toBe("false");
});
