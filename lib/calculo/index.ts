/**
 * Motor de cálculo de ProyecSales (funciones puras, sin base de datos).
 *
 * Sprint 1: pasos 1 a 5 (sumatorias, b, a, ecuación, interpretación y proyección de unidades).
 * Los pasos 6 a 10 (distribución por línea, ventas brutas y resumen, Sprint 2) se agregan
 * como nuevos campos de ResultadoCalculo sin cambiar los anteriores.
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
import {
  advertenciasProyeccion,
  proyectarUnidades,
  totalProyeccion,
  type FilaProyeccion,
} from "./proyeccion";
import type Decimal from "decimal.js";

export type EntradaCalculo = {
  /** Históricos ordenados por X. */
  periodos: Periodo[];
  /** Participaciones (%) de las líneas del escenario. */
  participaciones: ValorNumerico[];
  /** Unidad de medida de la empresa, p. ej. "pares". */
  unidadMedida: string;
  /** Horizonte h (1 a 12). */
  horizonte: number;
};

export type ResultadoCalculo = {
  ok: true;
  sumatorias: Sumatorias;
  coeficientes: Coeficientes;
  ecuacion: string;
  interpretacion: string;
  proyeccion: {
    filas: FilaProyeccion[];
    /** Suma de las unidades redondeadas válidas. */
    total: Decimal;
    advertencias: string[];
  };
  // Sprint 2: distribucionPorLinea, ventasBrutas, resumen.
};

export type CalculoBloqueado = { ok: false; motivos: MotivoBloqueo[] };

export function calcularPresupuesto(entrada: EntradaCalculo): ResultadoCalculo | CalculoBloqueado {
  const motivos = validarDatosCalculo(entrada);
  if (motivos.length > 0) return { ok: false, motivos };

  const sumatorias = calcularSumatorias(entrada.periodos);
  const coeficientes = calcularCoeficientes(sumatorias);
  const filas = proyectarUnidades(coeficientes, sumatorias.n, entrada.horizonte);

  return {
    ok: true,
    sumatorias,
    coeficientes,
    ecuacion: ecuacionTexto(coeficientes),
    interpretacion: interpretarTendencia(coeficientes, entrada.unidadMedida),
    proyeccion: {
      filas,
      total: totalProyeccion(filas),
      advertencias: advertenciasProyeccion(filas, entrada.unidadMedida),
    },
  };
}

export * from "./constantes";
export * from "./decimal";
export * from "./minimosCuadrados";
export * from "./participacion";
export * from "./proyeccion";
export * from "./validacion";
