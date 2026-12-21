import { Prisma } from "@prisma/client";
import type { ZodError } from "zod";

/** Estado que devuelven las Server Actions a los formularios. */
export type EstadoFormulario = {
  ok: boolean;
  mensaje?: string;
  /** Errores por campo: { nombre: ["El nombre es obligatorio."] } */
  errores?: Record<string, string[] | undefined>;
  /** Valores enviados, para no perderlos si hay errores. */
  valores?: Record<string, string>;
};

export const estadoInicial: EstadoFormulario = { ok: false };

export function erroresDeZod(error: ZodError): Record<string, string[]> {
  const errores: Record<string, string[]> = {};
  for (const problema of error.issues) {
    const clave = problema.path.join(".") || "_";
    (errores[clave] ??= []).push(problema.message);
  }
  return errores;
}

/** Convierte un FormData en un objeto de texto (solo campos de texto). */
export function valoresDe(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  formData.forEach((valor, clave) => {
    if (typeof valor === "string" && !clave.startsWith("$ACTION")) valores[clave] = valor;
  });
  return valores;
}

/** true si el error es una violación de índice único de Prisma (P2002). */
export function esErrorDeUnicidad(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
