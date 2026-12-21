import { describe, expect, it } from "vitest";
import { escenarioSchema } from "@/lib/validaciones/escenario";
import { nombreCopia, nuevoParentId, ordenarLineasParaCopia } from "@/lib/escenarios/duplicar";

describe("HU-03 – validación del escenario (PA-03.1)", () => {
  it("acepta los cuatro tipos de período", () => {
    for (const tipo of ["SEMANAL", "MENSUAL", "TRIMESTRAL", "ANUAL"]) {
      expect(escenarioSchema.safeParse({ nombre: "E", tipoPeriodo: tipo, horizonte: "3" }).success).toBe(true);
    }
  });

  it("rechaza un tipo de período desconocido", () => {
    expect(escenarioSchema.safeParse({ nombre: "E", tipoPeriodo: "DIARIO", horizonte: "3" }).success).toBe(false);
  });

  it("usa horizonte 3 por defecto", () => {
    const r = escenarioSchema.parse({ nombre: "E", tipoPeriodo: "MENSUAL", horizonte: "" });
    expect(r.horizonte).toBe(3);
    expect(escenarioSchema.parse({ nombre: "E", tipoPeriodo: "MENSUAL" }).horizonte).toBe(3);
  });

  it("acepta horizontes de 1 a 12 y rechaza el resto", () => {
    expect(escenarioSchema.safeParse({ nombre: "E", tipoPeriodo: "MENSUAL", horizonte: "1" }).success).toBe(true);
    expect(escenarioSchema.safeParse({ nombre: "E", tipoPeriodo: "MENSUAL", horizonte: "12" }).success).toBe(true);
    for (const h of ["0", "13", "-1", "2.5", "abc"]) {
      const r = escenarioSchema.safeParse({ nombre: "E", tipoPeriodo: "MENSUAL", horizonte: h });
      expect(r.success).toBe(false);
      if (!r.success) expect(r.error.issues[0].message).toBe("El horizonte debe ser un número entero entre 1 y 12.");
    }
  });

  it("exige el nombre", () => {
    expect(escenarioSchema.safeParse({ nombre: "  ", tipoPeriodo: "MENSUAL", horizonte: "3" }).success).toBe(false);
  });
});

describe("HU-03 – duplicar escenario (PA-03.3)", () => {
  it("nombra la copia '<nombre> (copia)' y numera si ya existe", () => {
    expect(nombreCopia("Caso 1", new Set(["caso 1"]))).toBe("Caso 1 (copia)");
    expect(nombreCopia("Caso 1", new Set(["caso 1", "caso 1 (copia)"]))).toBe("Caso 1 (copia 2)");
  });

  it("ordena las líneas con los padres antes que los hijos", () => {
    const lineas = [
      { id: 3, parentId: 1 },
      { id: 1, parentId: null },
      { id: 4, parentId: 3 },
      { id: 2, parentId: null },
    ];
    const orden = ordenarLineasParaCopia(lineas).map((l) => l.id);
    expect(orden.indexOf(1)).toBeLessThan(orden.indexOf(3));
    expect(orden.indexOf(3)).toBeLessThan(orden.indexOf(4));
    expect(orden).toHaveLength(4);
  });

  it("reasigna parentId a los ids NUEVOS, nunca a los del original", () => {
    const lineas = [
      { id: 10, parentId: null },
      { id: 11, parentId: 10 },
    ];
    const mapa = new Map<number, number>();
    let siguienteId = 100;
    const copias: { id: number; parentId: number | null }[] = [];
    for (const l of ordenarLineasParaCopia(lineas)) {
      const nueva = { id: siguienteId++, parentId: nuevoParentId(l.parentId, mapa) };
      copias.push(nueva);
      mapa.set(l.id, nueva.id);
    }
    expect(copias).toEqual([
      { id: 100, parentId: null },
      { id: 101, parentId: 100 },
    ]);
  });

  it("detecta referencias circulares", () => {
    expect(() =>
      ordenarLineasParaCopia([
        { id: 1, parentId: 2 },
        { id: 2, parentId: 1 },
      ]),
    ).toThrow(/circular/);
  });
});
