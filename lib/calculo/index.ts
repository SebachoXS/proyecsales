/**
 * Motor de cálculo de ProyecSales (funciones puras, sin base de datos).
 *
 * Sprint 1: pasos 1 a 4 (sumatorias, b, a, ecuación e interpretación).
 * Los pasos siguientes (proyección, distribución por línea, ventas brutas y resumen)
 * se agregan como nuevos campos de ResultadoCalculo sin cambiar los anteriores.
 */
import type { ValorNumerico } from "./decimal";
import {
  calcularCoeficientes,
  calcularSumatorias,
  ecuacionTexto,
  interpretarTendencia,
  type Coeficientes,
  type Periodo,
  type Sumatorias,
} from "./minimosCuadrados";
import { validarDatosCalculo, type MotivoBloqueo } from "./validacion";

export type EntradaCalculo = {
  /** Históricos ordenados por X. */
  periodos: Periodo[];
  /** Participaciones (%) de las líneas del escenario. */
  participaciones: ValorNumerico[];
  /** Unidad de medida de la empresa, p. ej. "pares". */
  unidadMedida: string;
};

export type ResultadoCalculo = {
  ok: true;
  sumatorias: Sumatorias;
  coeficientes: Coeficientes;
  ecuacion: string;
  interpretacion: string;
};

export type CalculoBloqueado = { ok: false; motivos: MotivoBloqueo[] };

export function calcularPresupuesto(entrada: EntradaCalculo): ResultadoCalculo | CalculoBloqueado {
  const motivos = validarDatosCalculo(entrada);
  if (motivos.length > 0) return { ok: false, motivos };

  const sumatorias = calcularSumatorias(entrada.periodos);
  const coeficientes = calcularCoeficientes(sumatorias);

  return {
    ok: true,
    sumatorias,
    coeficientes,
    ecuacion: ecuacionTexto(coeficientes),
    interpretacion: interpretarTendencia(coeficientes, entrada.unidadMedida),
  };
}

export * from "./constantes";
export * from "./decimal";
export * from "./minimosCuadrados";
export * from "./participacion";
export * from "./validacion";
