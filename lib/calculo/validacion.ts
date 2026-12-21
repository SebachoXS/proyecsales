import { MIN_PERIODOS } from "./constantes";
import type { ValorNumerico } from "./decimal";
import type { Periodo } from "./minimosCuadrados";
import { participacionCompleta, sumarParticipaciones } from "./participacion";
import { formatearPorcentaje } from "@/lib/formato";

export type CodigoBloqueo = "CP-12" | "CP-11" | "X_NO_CONSECUTIVA";

/** Motivo por el que el cálculo se bloquea. Si hay varios, se muestran todos. */
export type MotivoBloqueo = { codigo: CodigoBloqueo; mensaje: string };

export type DatosValidacion = {
  periodos: Periodo[];
  participaciones: ValorNumerico[];
};

/**
 * Reglas que bloquean el cálculo (TI-04.2, TI-06.2, PA-06.2, PA-07.4):
 * - CP-12: menos de 5 períodos.
 * - X debe ser 1, 2, …, n (sin huecos ni repetidos).
 * - CP-11: participación ≠ 100 % (o sin líneas).
 */
export function validarDatosCalculo({ periodos, participaciones }: DatosValidacion): MotivoBloqueo[] {
  const motivos: MotivoBloqueo[] = [];

  if (periodos.length < MIN_PERIODOS) {
    motivos.push({
      codigo: "CP-12",
      mensaje: `Se necesitan al menos ${MIN_PERIODOS} períodos históricos para calcular; el escenario tiene ${periodos.length}.`,
    });
  }

  if (!periodos.every((p, i) => p.x === i + 1)) {
    motivos.push({
      codigo: "X_NO_CONSECUTIVA",
      mensaje: "Los períodos históricos no son consecutivos: X debe ser 1, 2, …, n sin huecos ni repetidos.",
    });
  }

  if (participaciones.length === 0) {
    motivos.push({
      codigo: "CP-11",
      mensaje: "No hay líneas de producto registradas: la participación total es 0 % y debe sumar 100 %.",
    });
  } else if (!participacionCompleta(participaciones)) {
    motivos.push({
      codigo: "CP-11",
      mensaje: `La participación de las líneas suma ${formatearPorcentaje(sumarParticipaciones(participaciones))} y debe sumar exactamente 100 %.`,
    });
  }

  return motivos;
}
