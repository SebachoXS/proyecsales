import { describe, expect, it } from "vitest";
import { normalizarNombre, limpiarNombre } from "@/lib/texto";
import { empresaSchema } from "@/lib/validaciones/empresa";

describe("HU-02 – nombre de empresa duplicado (PA-02.2)", () => {
  it("considera iguales nombres que solo difieren en mayúsculas y espacios", () => {
    expect(normalizarNombre("Calzados Andinos")).toBe(normalizarNombre(" calzados andinos "));
    expect(normalizarNombre("CALZADOS   ANDINOS")).toBe("calzados andinos");
  });

  it("distingue nombres realmente diferentes", () => {
    expect(normalizarNombre("Calzados Andinos")).not.toBe(normalizarNombre("Calzados del Sur"));
  });

  it("conserva las tildes y la ñ", () => {
    expect(normalizarNombre("  Compañía ÁNDES ")).toBe("compañía ándes");
  });

  it("limpia espacios del nombre visible sin cambiar mayúsculas", () => {
    expect(limpiarNombre("  Calzados   Andinos ")).toBe("Calzados Andinos");
  });
});

describe("HU-02 – campos obligatorios (TI-02.2)", () => {
  it("rechaza nombre y unidad vacíos con mensajes en español", () => {
    const r = empresaSchema.safeParse({ nombre: "   ", unidadMedida: "", moneda: "USD" });
    expect(r.success).toBe(false);
    if (!r.success) {
      const campos = r.error.issues.map((i) => i.path[0]);
      expect(campos).toContain("nombre");
      expect(campos).toContain("unidadMedida");
      expect(r.error.issues[0].message).toMatch(/obligatori/);
    }
  });

  it("solo admite USD", () => {
    expect(empresaSchema.safeParse({ nombre: "A", unidadMedida: "pares", moneda: "EUR" }).success).toBe(false);
    expect(empresaSchema.safeParse({ nombre: "A", unidadMedida: "pares", moneda: "USD" }).success).toBe(true);
  });
});
