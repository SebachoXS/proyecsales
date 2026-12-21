import { z } from "zod";
import { limpiarNombre } from "@/lib/texto";

export const MONEDAS = ["USD"] as const;

export const empresaSchema = z.object({
  nombre: z
    .string({ required_error: "El nombre de la empresa es obligatorio." })
    .transform(limpiarNombre)
    .pipe(
      z
        .string()
        .min(1, "El nombre de la empresa es obligatorio.")
        .max(100, "El nombre no puede tener más de 100 caracteres."),
    ),
  unidadMedida: z
    .string({ required_error: "La unidad de medida es obligatoria." })
    .transform(limpiarNombre)
    .pipe(
      z
        .string()
        .min(1, "La unidad de medida es obligatoria (p. ej. pares, unidades, kg).")
        .max(30, "La unidad de medida no puede tener más de 30 caracteres."),
    ),
  moneda: z.enum(MONEDAS, {
    errorMap: () => ({ message: "En esta versión solo se admite la moneda USD." }),
  }),
});

export type DatosEmpresa = z.infer<typeof empresaSchema>;
