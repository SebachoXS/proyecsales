import Decimal from "decimal.js";

/**
 * Decimal configurado para todo el motor:
 * - 40 dígitos de precisión (los coeficientes se guardan con precisión completa).
 * - Redondeo HALF_UP: 0,5 se redondea alejándose de cero (2,5 → 3; −2,5 → −3),
 *   igual que REDONDEAR de Excel. Nunca redondeo bancario.
 *
 * Prohibido en el motor: Math.round y Number.prototype.toFixed.
 */
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type D = Decimal;

/** Valores aceptados por el motor: números, textos o Decimal (también Prisma.Decimal). */
export type ValorNumerico = number | string | { toString(): string };

/** Convierte cualquier valor numérico (incluido Prisma.Decimal) a D sin pasar por coma flotante. */
export function aDecimal(valor: ValorNumerico): Decimal {
  if (typeof valor === "number" || typeof valor === "string") return new D(valor);
  return new D(valor.toString());
}
