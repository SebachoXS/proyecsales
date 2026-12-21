"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { asignarX, historicosSchema } from "@/lib/validaciones/historico";
import { erroresDeTabla, leerFilas, type EstadoTabla } from "@/lib/tablas";

export type FilaHistoricoGuardada = { id: number; x: number; etiqueta: string; unidades: number };

/**
 * TI-04.1 / TI-04.2 – Guarda la tabla editable de ventas históricas (PA-04.1, PA-04.2, PA-04.3).
 * Inserta, edita y elimina en una transacción y vuelve a numerar X = 1..n según el orden de la tabla.
 */
export async function guardarHistoricos(
  escenarioId: number,
  _estado: EstadoTabla<FilaHistoricoGuardada>,
  formData: FormData,
): Promise<EstadoTabla<FilaHistoricoGuardada>> {
  const datos = leerFilas(formData);
  if (!Array.isArray(datos)) return { ok: false, errores: ["No se pudo leer la tabla. Recarga la página."] };

  const resultado = historicosSchema.safeParse(datos);
  if (!resultado.success) {
    return {
      ok: false,
      mensaje: "No se guardó: corrige los valores marcados en la tabla.",
      ...erroresDeTabla(resultado.error),
    };
  }
  const filas = asignarX(resultado.data);

  const guardadas = await prisma.$transaction(async (tx) => {
    const existentes = await tx.ventaHistorica.findMany({ where: { escenarioId }, select: { id: true } });
    const idsExistentes = new Set(existentes.map((e) => e.id));
    const idsConservados = filas.map((f) => f.id).filter((id): id is number => id !== undefined && idsExistentes.has(id));

    // Eliminar los períodos que el analista quitó de la tabla.
    await tx.ventaHistorica.deleteMany({ where: { escenarioId, id: { notIn: idsConservados } } });

    // Mover temporalmente X a negativos para no chocar con el índice único (escenario, x) al renumerar.
    await tx.ventaHistorica.updateMany({ where: { escenarioId }, data: { x: { multiply: -1 } } });

    for (const fila of filas) {
      if (fila.id !== undefined && idsExistentes.has(fila.id)) {
        await tx.ventaHistorica.update({
          where: { id: fila.id },
          data: { x: fila.x, etiqueta: fila.etiqueta, unidades: fila.unidades },
        });
      } else {
        await tx.ventaHistorica.create({
          data: { escenarioId, x: fila.x, etiqueta: fila.etiqueta, unidades: fila.unidades },
        });
      }
    }

    return tx.ventaHistorica.findMany({
      where: { escenarioId },
      orderBy: { x: "asc" },
      select: { id: true, x: true, etiqueta: true, unidades: true },
    });
  });

  // El layout también cambia: con históricos el tipo de período queda bloqueado.
  revalidatePath(`/escenarios/${escenarioId}`, "layout");
  return {
    ok: true,
    mensaje: `Tabla guardada: ${guardadas.length} período(s) registrados.`,
    filas: guardadas,
    version: Date.now(),
  };
}
