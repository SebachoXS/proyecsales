import { normalizarNombre } from "@/lib/texto";

/**
 * Nombre de la copia de un escenario: "<nombre> (copia)".
 * Supuesto: si ya existe, se numera "(copia 2)", "(copia 3)"… para respetar
 * que el nombre sea único dentro de la empresa.
 */
export function nombreCopia(nombre: string, nombresNormalizadosExistentes: Set<string>): string {
  let candidato = `${nombre} (copia)`;
  let numero = 2;
  while (nombresNormalizadosExistentes.has(normalizarNombre(candidato))) {
    candidato = `${nombre} (copia ${numero})`;
    numero++;
  }
  return candidato;
}

type LineaConPadre = { id: number; parentId: number | null };

/**
 * Ordena las líneas para copiarlas: cada padre antes que sus hijos.
 * Así, al crear la copia de un hijo, el id nuevo de su padre ya existe.
 * Un parentId que no pertenece al escenario se trata como línea raíz.
 */
export function ordenarLineasParaCopia<T extends LineaConPadre>(lineas: T[]): T[] {
  const ids = new Set(lineas.map((l) => l.id));
  const colocadas = new Set<number>();
  const resultado: T[] = [];
  let pendientes = [...lineas];

  while (pendientes.length > 0) {
    const listas = pendientes.filter(
      (l) => l.parentId === null || !ids.has(l.parentId) || colocadas.has(l.parentId),
    );
    if (listas.length === 0) {
      throw new Error("Las líneas de producto tienen una referencia circular en id_padre.");
    }
    for (const l of listas) {
      resultado.push(l);
      colocadas.add(l.id);
    }
    pendientes = pendientes.filter((l) => !colocadas.has(l.id));
  }
  return resultado;
}

/**
 * Reasigna el parentId de una copia: devuelve el id NUEVO del padre (nunca el del original).
 */
export function nuevoParentId(parentIdOriginal: number | null, mapaIds: Map<number, number>): number | null {
  if (parentIdOriginal === null) return null;
  return mapaIds.get(parentIdOriginal) ?? null;
}
