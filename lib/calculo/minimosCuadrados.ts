import type Decimal from "decimal.js";
import { D, aDecimal, type ValorNumerico } from "./decimal";
import { formatearCoeficiente } from "@/lib/formato";

/** Un período histórico: X (1..n) e Y (unidades vendidas). */
export type Periodo = { x: number; unidades: ValorNumerico };

/** Paso 1 del modelo: n, ΣX, ΣY, ΣX², ΣXY. */
export type Sumatorias = {
  n: number;
  sumaX: Decimal;
  sumaY: Decimal;
  sumaX2: Decimal;
  sumaXY: Decimal;
};

/** Pasos 2 y 3: coeficientes con precisión completa (se redondean solo al mostrar). */
export type Coeficientes = { a: Decimal; b: Decimal };

/** TI-07.1 – Paso 1: sumatorias. */
export function calcularSumatorias(periodos: Periodo[]): Sumatorias {
  let sumaX = new D(0);
  let sumaY = new D(0);
  let sumaX2 = new D(0);
  let sumaXY = new D(0);

  for (const { x, unidades } of periodos) {
    const X = new D(x);
    const Y = aDecimal(unidades);
    sumaX = sumaX.plus(X);
    sumaY = sumaY.plus(Y);
    sumaX2 = sumaX2.plus(X.times(X));
    sumaXY = sumaXY.plus(X.times(Y));
  }

  return { n: periodos.length, sumaX, sumaY, sumaX2, sumaXY };
}

/**
 * TI-07.1 – Pasos 2 y 3:
 *   b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²)
 *   a = (ΣY − b·ΣX) / n
 */
export function calcularCoeficientes(s: Sumatorias): Coeficientes {
  const n = new D(s.n);
  const denominador = n.times(s.sumaX2).minus(s.sumaX.pow(2));
  if (denominador.isZero()) {
    throw new Error("No se puede calcular b: se necesitan al menos 2 períodos distintos.");
  }
  const b = n.times(s.sumaXY).minus(s.sumaX.times(s.sumaY)).dividedBy(denominador);
  const a = s.sumaY.minus(b.times(s.sumaX)).dividedBy(n);
  return { a, b };
}

/** Paso 4: Y = a + bX, p. ej. "Y = 760 + 80X" o "Y = 120 − 20X". */
export function ecuacionTexto({ a, b }: Coeficientes): string {
  const signo = b.isNegative() && !b.isZero() ? "−" : "+";
  return `Y = ${formatearCoeficiente(a)} ${signo} ${formatearCoeficiente(b.abs())}X`;
}

/** Paso 4: interpretación de b con la unidad de medida de la empresa. */
export function interpretarTendencia({ a, b }: Coeficientes, unidadMedida: string): string {
  if (b.isZero()) {
    return `Las ventas se mantienen constantes en ${formatearCoeficiente(a)} ${unidadMedida} por período.`;
  }
  const sentido = b.greaterThan(0) ? "más" : "menos";
  return `Cada período se venden en promedio ${formatearCoeficiente(b.abs())} ${unidadMedida} ${sentido}.`;
}
