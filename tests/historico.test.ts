import { describe, expect, it } from "vitest";
import { asignarX, historicosSchema, sonConsecutivos } from "@/lib/validaciones/historico";

const fila = (unidades: string, etiqueta = "") => ({ etiqueta, unidades });

describe("HU-04 – validación de unidades (PA-04.3)", () => {
  it("acepta enteros ≥ 0, incluido 0", () => {
    const r = historicosSchema.safeParse([fila("850"), fila("0")]);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.map((f) => f.unidades)).toEqual([850, 0]);
  });

  it("rechaza un valor vacío con mensaje", () => {
    const r = historicosSchema.safeParse([fila("850"), fila("  ")]);
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0].path).toEqual([1, "unidades"]);
      expect(r.error.issues[0].message).toMatch(/vacío/);
    }
  });

  it("rechaza un valor negativo con mensaje", () => {
    const r = historicosSchema.safeParse([fila("-5")]);
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe("Las unidades no pueden ser negativas.");
  });

  it("rechaza decimales y texto", () => {
    expect(historicosSchema.safeParse([fila("12.5")]).success).toBe(false);
    expect(historicosSchema.safeParse([fila("abc")]).success).toBe(false);
  });
});

describe("HU-04 – X consecutiva desde 1 (PA-04.2)", () => {
  it("asigna X = 1..n en el orden de la tabla", () => {
    expect(asignarX([{ u: 850 }, { u: 920 }, { u: 980 }]).map((f) => f.x)).toEqual([1, 2, 3]);
  });

  it("renumera al eliminar un período del medio", () => {
    const filas = [{ u: 850 }, { u: 920 }, { u: 980 }, { u: 1080 }];
    const sinSegundo = filas.filter((_, i) => i !== 1);
    expect(asignarX(sinSegundo).map((f) => [f.x, f.u])).toEqual([
      [1, 850],
      [2, 980],
      [3, 1080],
    ]);
  });

  it("detecta huecos y repetidos", () => {
    expect(sonConsecutivos([1, 2, 3, 4, 5])).toBe(true);
    expect(sonConsecutivos([1, 2, 4, 5, 6])).toBe(false);
    expect(sonConsecutivos([1, 2, 2, 3, 4])).toBe(false);
    expect(sonConsecutivos([2, 3, 4, 5, 6])).toBe(false);
  });
});
