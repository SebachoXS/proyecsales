import type { ZodError } from "zod";

/** Estado que devuelven las Server Actions de las tablas editables (históricos y líneas). */
export type EstadoTabla<F> = {
  ok: boolean;
  mensaje?: string;
  /** Errores generales (no ligados a una fila). */
  errores?: string[];
  /** Errores por fila (índice 0..n-1) y campo. */
  erroresFilas?: Record<number, Record<string, string>>;
  /** Filas guardadas (con sus ids) para refrescar la tabla tras guardar. */
  filas?: F[];
  /** Cambia en cada guardado correcto. */
  version?: number;
};

/** Separa los errores de Zod de un arreglo en errores por fila y errores generales. */
export function erroresDeTabla(error: ZodError): Pick<EstadoTabla<never>, "errores" | "erroresFilas"> {
  const erroresFilas: Record<number, Record<string, string>> = {};
  const errores: string[] = [];
  for (const problema of error.issues) {
    const [indice, campo] = problema.path;
    if (typeof indice === "number" && typeof campo === "string") {
      (erroresFilas[indice] ??= {})[campo] ??= problema.message;
    } else {
      errores.push(problema.message);
    }
  }
  return { errores, erroresFilas };
}

/** Lee el JSON de filas enviado por la tabla editable. */
export function leerFilas(formData: FormData): unknown {
  const texto = formData.get("filas");
  if (typeof texto !== "string") return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}
