import { z } from "zod";
import { limpiarNombre } from "@/lib/texto";
import { D } from "@/lib/calculo/decimal";

/** Acepta coma o punto decimal y devuelve el texto con punto ("12,5" → "12.5"). */
const aPunto = (v: string) => v.trim().replace(",", ".");

/** Una fila de la tabla editable de líneas de producto. */
export const filaLineaSchema = z.object({
  id: z.number().int().positive().optional(),
  nombre: z
    .string({ required_error: "El nombre de la línea es obligatorio." })
    .transform(limpiarNombre)
    .pipe(
      z
        .string()
        .min(1, "El nombre de la línea es obligatorio.")
        .max(80, "El nombre no puede tener más de 80 caracteres."),
    ),
  // Porcentaje con hasta 2 decimales, ingresado manualmente.
  participacion: z
    .string({ required_error: "Ingresa la participación." })
    .transform(aPunto)
    .pipe(
      z
        .string()
        .min(1, "Ingresa la participación (%).")
        .regex(/^\d{1,3}(\.\d{1,2})?$/, "La participación debe ser un porcentaje con hasta 2 decimales (p. ej. 45 o 33,33).")
        .refine((v) => new D(v).gt(0) && new D(v).lte(100), "La participación debe ser mayor que 0 y como máximo 100 %."),
    ),
  // PA-06.3: precio con hasta 2 decimales y mayor que 0.
  precio: z
    .string({ required_error: "Ingresa el precio." })
    .transform(aPunto)
    .pipe(
      z
        .string()
        .min(1, "Ingresa el precio.")
        .regex(/^\d{1,10}(\.\d{1,2})?$/, "El precio debe ser un número positivo con hasta 2 decimales (p. ej. 12,50).")
        .refine((v) => new D(v).gt(0), "El precio debe ser mayor que 0."),
    ),
});

export const lineasSchema = z.array(filaLineaSchema).max(100, "Se admiten como máximo 100 líneas por escenario.");

export type FilaLinea = z.infer<typeof filaLineaSchema>;
