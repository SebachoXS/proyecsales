import { z } from "zod";
import { limpiarNombre } from "@/lib/texto";
import { HORIZONTE_MAX, HORIZONTE_MIN, HORIZONTE_POR_DEFECTO, TIPOS_PERIODO } from "@/lib/periodos";

const MENSAJE_HORIZONTE = `El horizonte debe ser un número entero entre ${HORIZONTE_MIN} y ${HORIZONTE_MAX}.`;

export const escenarioSchema = z.object({
  nombre: z
    .string({ required_error: "El nombre del escenario es obligatorio." })
    .transform(limpiarNombre)
    .pipe(
      z
        .string()
        .min(1, "El nombre del escenario es obligatorio.")
        .max(80, "El nombre del escenario no puede tener más de 80 caracteres."),
    ),
  tipoPeriodo: z.enum(TIPOS_PERIODO, {
    errorMap: () => ({ message: "Selecciona el tipo de período: semanal, mensual, trimestral o anual." }),
  }),
  // PA-03.1: horizonte de 1 a 12; si se deja vacío se usa 3.
  horizonte: z
    .string()
    .optional()
    .transform((v) => (v === undefined || v.trim() === "" ? String(HORIZONTE_POR_DEFECTO) : v.trim()))
    .pipe(
      z
        .string()
        .regex(/^-?\d+$/, MENSAJE_HORIZONTE)
        .transform(Number)
        .pipe(z.number().int().min(HORIZONTE_MIN, MENSAJE_HORIZONTE).max(HORIZONTE_MAX, MENSAJE_HORIZONTE)),
    ),
});

export type DatosEscenario = z.infer<typeof escenarioSchema>;
