// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";
import { borrarAusentes } from "@/datos/jugadores";
import { borrarUsoAnterior } from "@/datos/uso";
import { GET } from "./route";

vi.mock("@/datos/jugadores", () => ({ borrarAusentes: vi.fn() }));
vi.mock("@/datos/uso", () => ({ borrarUsoAnterior: vi.fn() }));

const CLAVE = "clave-de-prueba";
const llamar = (autorizacion?: string) =>
  GET(new NextRequest("http://localhost:3000/tareas/diaria", { headers: autorizacion ? { authorization: autorizacion } : {} }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("CRON_SECRET", CLAVE);
  vi.mocked(borrarAusentes).mockResolvedValue(true);
  vi.mocked(borrarUsoAnterior).mockResolvedValue(true);
});

test("borra lo que ya no hay que guardar", async () => {
  expect((await llamar(`Bearer ${CLAVE}`)).status).toBe(200);
  expect(borrarAusentes).toHaveBeenCalledOnce();
  expect(borrarUsoAnterior).toHaveBeenCalledOnce();
});

test.each([["sin clave", undefined], ["con otra clave", "Bearer otra"]])("no hace nada %s", async (_caso, autorizacion) => {
  expect((await llamar(autorizacion)).status).toBe(401);
  expect(borrarAusentes).not.toHaveBeenCalled();
});

test("si falta la clave en el servidor, nadie puede llamarla", async () => {
  vi.stubEnv("CRON_SECRET", "");
  expect((await llamar("Bearer ")).status).toBe(401);
  expect((await llamar("Bearer undefined")).status).toBe(401);
  expect(borrarAusentes).not.toHaveBeenCalled();
});

test("si la base de datos no responde, queda como fallo en el registro", async () => {
  vi.mocked(borrarAusentes).mockResolvedValue(false);
  expect((await llamar(`Bearer ${CLAVE}`)).status).toBe(503);
});
