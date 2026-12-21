/**
 * Normaliza un nombre para compararlo sin distinguir mayúsculas ni espacios sobrantes.
 * "  Calzados   Andinos " → "calzados andinos".
 *
 * Supuesto (PA-02.2): además de quitar los espacios al inicio y al final, se reducen
 * los espacios repetidos del medio a uno solo.
 */
export function normalizarNombre(nombre: string): string {
  return nombre.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("es");
}

/** Quita los espacios sobrantes conservando las mayúsculas, para guardar el nombre visible. */
export function limpiarNombre(nombre: string): string {
  return nombre.normalize("NFC").trim().replace(/\s+/g, " ");
}
