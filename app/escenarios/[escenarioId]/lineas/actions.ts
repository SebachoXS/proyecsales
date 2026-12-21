"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { lineasSchema } from "@/lib/validaciones/linea";
import { participacionCompleta, sumarParticipaciones } from "@/lib/calculo/participacion";
import { formatearPorcentaje } from "@/lib/formato";
import { erroresDeTabla, leerFilas, type EstadoTabla } from "@/lib/tablas";

export type FilaLineaGuardada = { id: number; nombre: string; participacion: string; precio: string };

/**
 * TI-06.1 – Guarda las N líneas del escenario con participación y precio (PA-06.1, PA-06.3).
 * La suma ≠ 100 % no impide guardar: bloquea el cálculo (PA-06.2, CP-11).
 */
export async function guardarLineas(
  escenarioId: number,
  _estado: EstadoTabla<FilaLineaGuardada>,
  formData: FormData,
): Promise<EstadoTabla<FilaLineaGuardada>> {
  const datos = leerFilas(formData);
  if (!Array.isArray(datos)) return { ok: false, errores: ["No se pudo leer la tabla. Recarga la página."] };

  const resultado = lineasSchema.safeParse(datos);
  if (!resultado.success) {
    return {
      ok: false,
      mensaje: "No se guardó: corrige los valores marcados en la tabla.",
      ...erroresDeTabla(resultado.error),
    };
  }
  const filas = resultado.data;

  const guardadas = await prisma.$transaction(async (tx) => {
    const existentes = await tx.lineaProducto.findMany({ where: { escenarioId }, select: { id: true } });
    const idsExistentes = new Set(existentes.map((e) => e.id));
    const idsConservados = filas.map((f) => f.id).filter((id): id is number => id !== undefined && idsExistentes.has(id));

    await tx.lineaProducto.deleteMany({ where: { escenarioId, id: { notIn: idsConservados } } });

    for (const [orden, fila] of filas.entries()) {
      const data = { nombre: fila.nombre, participacion: fila.participacion, precio: fila.precio, orden };
      if (fila.id !== undefined && idsExistentes.has(fila.id)) {
        // parentId no se toca: las subcategorías llegan en el Sprint 2 (HU-23).
        await tx.lineaProducto.update({ where: { id: fila.id }, data });
      } else {
        await tx.lineaProducto.create({ data: { ...data, escenarioId } });
      }
    }

    return tx.lineaProducto.findMany({ where: { escenarioId }, orderBy: { orden: "asc" } });
  });

  revalidatePath(`/escenarios/${escenarioId}`, "layout");

  const participaciones = guardadas.map((l) => l.participacion.toString());
  const aviso = participacionCompleta(participaciones)
    ? ""
    : ` Atención: la participación suma ${formatearPorcentaje(sumarParticipaciones(participaciones))}; debe sumar 100 % para poder calcular.`;

  return {
    ok: true,
    mensaje: `Tabla guardada: ${guardadas.length} línea(s).${aviso}`,
    filas: guardadas.map((l) => ({
      id: l.id,
      nombre: l.nombre,
      participacion: l.participacion.toString(),
      precio: l.precio.toFixed(2),
    })),
    version: Date.now(),
  };
}
