const numero = new Intl.NumberFormat("es-MX");

export const textoDeTotal = (total: number) => (total === 1 ? "1 juego" : `${numero.format(total)} juegos`);

export function textoDeLectura(leida: number, ahora = Date.now()): string {
  const horas = Math.floor((ahora - leida) / 3_600_000);
  if (horas < 1) return "Actualizada hace menos de una hora";
  if (horas >= 48) return `Actualizada hace ${numero.format(Math.floor(horas / 24))} días`;
  return `Actualizada hace ${horas} ${horas === 1 ? "hora" : "horas"}`;
}
