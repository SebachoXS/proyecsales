import type Decimal from "decimal.js";
import { D, aDecimal, type ValorNumerico } from "./decimal";
import { UMBRAL_HORIZONTE_LEJANO } from "./constantes";
import type { Coeficientes } from "./minimosCuadrados";
import { HORIZONTE_MAX, HORIZONTE_MIN } from "@/lib/periodos";
import { formatearEntero } from "@/lib/formato";

/**
 * PA-08.3 – Redondeo aritmético HALF_UP (igual que REDONDEAR de Excel):
 * 2,5 → 3; 1 239,5 → 1 240; −2,5 → −3. Nunca redondeo bancario.
 */
export function redondearHalfUp(valor: ValorNumerico, decimales = 0): Decimal {
  const r = aDecimal(valor).toDecimalPlaces(decimales, D.ROUND_HALF_UP);
  return r.isZero() ? new D(0) : r; // evita −0
}

export type FilaProyeccion = {
  /** X = n + 1 … n + h */
  x: number;
  /** a + b·X con precisión completa. */
  valorExacto: Decimal;
  /** Unidades proyectadas: redondeoHALF_UP(a + b·X) a entero. */
  unidades: Decimal;
  /** false si la proyección es negativa: no es una venta válida. */
  valida: boolean;
};

/** TI-08.1 – Paso 5: proyección para X = n+1 … n+h. */
export function proyectarUnidades(c: Coeficientes, n: number, h: number): FilaProyeccion[] {
  if (!Number.isInteger(h) || h < HORIZONTE_MIN || h > HORIZONTE_MAX) {
    throw new Error(`El horizonte debe ser un entero entre ${HORIZONTE_MIN} y ${HORIZONTE_MAX}.`);
  }
  const filas: FilaProyeccion[] = [];
  for (let x = n + 1; x <= n + h; x++) {
    const valorExacto = c.a.plus(c.b.times(x));
    const unidades = redondearHalfUp(valorExacto);
    // Una proyección negativa no se reemplaza por cero: se marca como no válida.
    filas.push({ x, valorExacto, unidades, valida: !unidades.isNegative() });
  }
  return filas;
}

/** Total = suma de las unidades YA redondeadas de las filas válidas (caso 2: 1 270, no 1 270,52). */
export function totalProyeccion(filas: FilaProyeccion[]): Decimal {
  return filas.filter((f) => f.valida).reduce<Decimal>((t, f) => t.plus(f.unidades), new D(0));
}

/** Advertencias de la proyección: valores negativos y horizonte lejano. */
export function advertenciasProyeccion(filas: FilaProyeccion[], unidadMedida: string): string[] {
  const avisos: string[] = [];
  for (const f of filas) {
    if (!f.valida) {
      avisos.push(
        `La proyección del período X = ${f.x} es negativa (${formatearEntero(f.unidades)} ${unidadMedida}): no se acepta como venta válida y se excluye del total.`,
      );
    }
  }
  if (filas.length > UMBRAL_HORIZONTE_LEJANO) {
    avisos.push(
      `El horizonte es de ${filas.length} períodos: las proyecciones más allá de ${UMBRAL_HORIZONTE_LEJANO} períodos tienen mayor incertidumbre.`,
    );
  }
  return avisos;
}
