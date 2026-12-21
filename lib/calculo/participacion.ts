import type Decimal from "decimal.js";
import { D, aDecimal, type ValorNumerico } from "./decimal";

export const PARTICIPACION_TOTAL = 100;

/** Suma exacta de las participaciones (en %), con decimal.js. */
export function sumarParticipaciones(participaciones: ValorNumerico[]): Decimal {
  return participaciones.reduce<Decimal>((suma, p) => suma.plus(aDecimal(p)), new D(0));
}

/** TI-06.2 – true solo si la suma es exactamente 100 (sin tolerancia). */
export function participacionCompleta(participaciones: ValorNumerico[]): boolean {
  return participaciones.length > 0 && sumarParticipaciones(participaciones).eq(PARTICIPACION_TOTAL);
}
