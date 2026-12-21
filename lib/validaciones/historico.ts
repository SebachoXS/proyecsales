import { z } from "zod";
import { limpiarNombre } from "@/lib/texto";

const MAX_ENTERO = 2_147_483_647;

/** Una fila de la tabla editable de ventas históricas, tal como llega del formulario. */
export const filaHistoricoSchema = z.object({
  id: z.number().int().positive().optional(),
  etiqueta: z
    .string()
    .default("")
    .transform(limpiarNombre)
    .pipe(z.string().max(40, "La etiqueta no puede tener más de 40 caracteres.")),
  // PA-04.3: vacío o negativo se rechaza. Supuesto: enteros ≥ 0 (se acepta 0).
  unidades: z
    .string({ required_error: "Ingresa las unidades vendidas." })
    .trim()
    .min(1, "Ingresa las unidades vendidas (el valor no puede quedar vacío).")
    .regex(/^-?\d+$/, "Las unidades deben ser un número entero, sin decimales ni letras.")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(0, "Las unidades no pueden ser negativas.")
        .max(MAX_ENTERO, "El valor de unidades es demasiado grande."),
    ),
});

export const historicosSchema = z
  .array(filaHistoricoSchema)
  .max(500, "Se admiten como máximo 500 períodos por escenario.");

export type FilaHistorico = z.infer<typeof filaHistoricoSchema>;

/**
 * PA-04.2: X se asigna de forma consecutiva desde 1 según el orden de la tabla.
 * El usuario nunca escribe X; al eliminar un período, los siguientes se renumeran.
 */
export function asignarX<T>(filas: T[]): (T & { x: number })[] {
  return filas.map((fila, i) => ({ ...fila, x: i + 1 }));
}

/** true si los valores de X son exactamente 1, 2, …, n (sin huecos ni repetidos). */
export function sonConsecutivos(xs: number[]): boolean {
  return xs.every((x, i) => x === i + 1);
}
