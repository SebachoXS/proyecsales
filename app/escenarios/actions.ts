"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizarNombre } from "@/lib/texto";
import { escenarioSchema } from "@/lib/validaciones/escenario";
import { nombreCopia, nuevoParentId, ordenarLineasParaCopia } from "@/lib/escenarios/duplicar";
import {
  erroresDeZod,
  esErrorDeUnicidad,
  valoresDe,
  type EstadoFormulario,
} from "@/lib/formularios";

const MENSAJE_DUPLICADO = "Ya existe un escenario con ese nombre en esta empresa.";

/** TI-03.1 – Crear escenario (PA-03.1, PA-03.2). */
export async function crearEscenario(
  empresaId: number,
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const valores = valoresDe(formData);
  const resultado = escenarioSchema.safeParse(valores);
  if (!resultado.success) {
    return { ok: false, mensaje: "Revisa los datos marcados.", errores: erroresDeZod(resultado.error), valores };
  }
  const datos = resultado.data;

  let escenarioId: number;
  try {
    const escenario = await prisma.escenario.create({
      data: { ...datos, empresaId, nombreNormalizado: normalizarNombre(datos.nombre) },
    });
    escenarioId = escenario.id;
  } catch (error) {
    if (esErrorDeUnicidad(error)) return { ok: false, errores: { nombre: [MENSAJE_DUPLICADO] }, valores };
    throw error;
  }

  revalidatePath(`/empresas/${empresaId}/escenarios`);
  redirect(`/escenarios/${escenarioId}`);
}

/** TI-03.1 – Editar escenario. El tipo de período no cambia si ya hay históricos. */
export async function actualizarEscenario(
  escenarioId: number,
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const valores = valoresDe(formData);
  const resultado = escenarioSchema.safeParse(valores);
  if (!resultado.success) {
    return { ok: false, mensaje: "Revisa los datos marcados.", errores: erroresDeZod(resultado.error), valores };
  }
  const datos = resultado.data;

  const actual = await prisma.escenario.findUnique({
    where: { id: escenarioId },
    include: { _count: { select: { ventas: true } } },
  });
  if (!actual) return { ok: false, mensaje: "El escenario ya no existe.", valores };

  if (actual._count.ventas > 0 && datos.tipoPeriodo !== actual.tipoPeriodo) {
    return {
      ok: false,
      errores: {
        tipoPeriodo: [
          "No se puede cambiar el tipo de período porque el escenario ya tiene ventas históricas (no se mezclan tipos de período).",
        ],
      },
      valores,
    };
  }

  try {
    await prisma.escenario.update({
      where: { id: escenarioId },
      data: { ...datos, nombreNormalizado: normalizarNombre(datos.nombre) },
    });
  } catch (error) {
    if (esErrorDeUnicidad(error)) return { ok: false, errores: { nombre: [MENSAJE_DUPLICADO] }, valores };
    throw error;
  }

  revalidatePath(`/escenarios/${escenarioId}`, "layout");
  revalidatePath(`/empresas/${actual.empresaId}/escenarios`);
  return { ok: true, mensaje: "Cambios guardados.", valores };
}

/**
 * TI-03.1 – Duplicar escenario (PA-03.3).
 * Copia en una sola transacción: datos del escenario (sus "supuestos" en el Sprint 1),
 * históricos y líneas con participación y precio. El parentId de cada línea copiada
 * apunta al id NUEVO de su padre, así la copia es independiente del original.
 */
export async function duplicarEscenario(escenarioId: number): Promise<void> {
  const copiaId = await prisma.$transaction(async (tx) => {
    const original = await tx.escenario.findUniqueOrThrow({
      where: { id: escenarioId },
      include: { ventas: { orderBy: { x: "asc" } }, lineas: { orderBy: { orden: "asc" } } },
    });

    const existentes = await tx.escenario.findMany({
      where: { empresaId: original.empresaId },
      select: { nombreNormalizado: true },
    });
    const nombre = nombreCopia(original.nombre, new Set(existentes.map((e) => e.nombreNormalizado)));

    // Supuestos del Sprint 1 = datos del propio escenario. Los supuestos que se agreguen
    // en sprints siguientes (tablas propias) se copian aquí, dentro de esta transacción.
    const copia = await tx.escenario.create({
      data: {
        empresaId: original.empresaId,
        nombre,
        nombreNormalizado: normalizarNombre(nombre),
        tipoPeriodo: original.tipoPeriodo,
        horizonte: original.horizonte,
      },
    });

    if (original.ventas.length > 0) {
      await tx.ventaHistorica.createMany({
        data: original.ventas.map((v) => ({
          escenarioId: copia.id,
          x: v.x,
          etiqueta: v.etiqueta,
          unidades: v.unidades,
        })),
      });
    }

    const mapaIds = new Map<number, number>();
    for (const linea of ordenarLineasParaCopia(original.lineas)) {
      const nueva = await tx.lineaProducto.create({
        data: {
          escenarioId: copia.id,
          parentId: nuevoParentId(linea.parentId, mapaIds),
          nombre: linea.nombre,
          participacion: linea.participacion,
          precio: linea.precio,
          orden: linea.orden,
        },
      });
      mapaIds.set(linea.id, nueva.id);
    }

    return copia.id;
  });

  revalidatePath("/empresas");
  redirect(`/escenarios/${copiaId}`);
}
