"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizarNombre } from "@/lib/texto";
import { empresaSchema } from "@/lib/validaciones/empresa";
import {
  erroresDeZod,
  esErrorDeUnicidad,
  valoresDe,
  type EstadoFormulario,
} from "@/lib/formularios";

function mensajeDuplicado(nombre: string) {
  return `Ya existe una empresa con el nombre «${nombre}». Usa otro nombre.`;
}

/** TI-02.1 / TI-02.2 – Registrar empresa (PA-02.1, PA-02.2). */
export async function crearEmpresa(
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const valores = valoresDe(formData);
  const resultado = empresaSchema.safeParse(valores);
  if (!resultado.success) {
    return { ok: false, mensaje: "Revisa los datos marcados.", errores: erroresDeZod(resultado.error), valores };
  }

  const datos = resultado.data;
  const nombreNormalizado = normalizarNombre(datos.nombre);

  const existente = await prisma.empresa.findUnique({ where: { nombreNormalizado } });
  if (existente) {
    return { ok: false, errores: { nombre: [mensajeDuplicado(existente.nombre)] }, valores };
  }

  try {
    await prisma.empresa.create({ data: { ...datos, nombreNormalizado } });
  } catch (error) {
    if (esErrorDeUnicidad(error)) {
      return { ok: false, errores: { nombre: [mensajeDuplicado(datos.nombre)] }, valores };
    }
    throw error;
  }

  revalidatePath("/empresas");
  return { ok: true, mensaje: `Empresa «${datos.nombre}» registrada.`, valores: { moneda: "USD" } };
}

/** TI-02.1 / TI-02.2 – Editar empresa. La validación de duplicados también aplica al editar. */
export async function actualizarEmpresa(
  empresaId: number,
  _estado: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const valores = valoresDe(formData);
  const resultado = empresaSchema.safeParse(valores);
  if (!resultado.success) {
    return { ok: false, mensaje: "Revisa los datos marcados.", errores: erroresDeZod(resultado.error), valores };
  }

  const datos = resultado.data;
  const nombreNormalizado = normalizarNombre(datos.nombre);

  const existente = await prisma.empresa.findUnique({ where: { nombreNormalizado } });
  if (existente && existente.id !== empresaId) {
    return { ok: false, errores: { nombre: [mensajeDuplicado(existente.nombre)] }, valores };
  }

  try {
    await prisma.empresa.update({ where: { id: empresaId }, data: { ...datos, nombreNormalizado } });
  } catch (error) {
    if (esErrorDeUnicidad(error)) {
      return { ok: false, errores: { nombre: [mensajeDuplicado(datos.nombre)] }, valores };
    }
    throw error;
  }

  revalidatePath("/empresas");
  redirect("/empresas");
}
