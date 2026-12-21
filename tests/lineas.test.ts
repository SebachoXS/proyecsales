import { describe, expect, it } from "vitest";
import { lineasSchema } from "@/lib/validaciones/linea";
import { participacionCompleta, sumarParticipaciones } from "@/lib/calculo/participacion";

const linea = (nombre: string, participacion: string, precio: string) => ({ nombre, participacion, precio });

describe("HU-06 – registro de N líneas (PA-06.1)", () => {
  it("acepta las líneas del caso 1 y del caso 2", () => {
    const caso1 = [linea("Damas", "45", "38"), linea("Caballeros", "35", "45"), linea("Niños", "20", "28")];
    const caso2 = [
      linea("A", "40", "12,50"),
      linea("B", "30", "8,00"),
      linea("C", "20", "20,00"),
      linea("D", "10", "5,75"),
    ];
    expect(lineasSchema.safeParse(caso1).success).toBe(true);
    const r = lineasSchema.safeParse(caso2);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.map((l) => l.precio)).toEqual(["12.50", "8.00", "20.00", "5.75"]);
  });
});

describe("HU-06 – precio (PA-06.3)", () => {
  it("admite hasta 2 decimales", () => {
    expect(lineasSchema.safeParse([linea("A", "100", "12.5")]).success).toBe(true);
    expect(lineasSchema.safeParse([linea("A", "100", "12,55")]).success).toBe(true);
    expect(lineasSchema.safeParse([linea("A", "100", "12,555")]).success).toBe(false);
  });

  it("debe ser mayor que 0", () => {
    const cero = lineasSchema.safeParse([linea("A", "100", "0")]);
    expect(cero.success).toBe(false);
    if (!cero.success) expect(cero.error.issues[0].message).toBe("El precio debe ser mayor que 0.");
    expect(lineasSchema.safeParse([linea("A", "100", "-5")]).success).toBe(false);
  });
});

describe("HU-06 – participación (TI-06.2)", () => {
  it("admite hasta 2 decimales y exige nombre", () => {
    expect(lineasSchema.safeParse([linea("A", "33,33", "1")]).success).toBe(true);
    expect(lineasSchema.safeParse([linea("A", "33,333", "1")]).success).toBe(false);
    expect(lineasSchema.safeParse([linea("", "50", "1")]).success).toBe(false);
  });

  it("suma de forma exacta con decimal.js", () => {
    // Con coma flotante 33.33 + 33.33 + 33.34 da 99.99999999999999.
    expect(sumarParticipaciones(["33.33", "33.33", "33.34"]).toString()).toBe("100");
    expect(participacionCompleta(["33.33", "33.33", "33.34"])).toBe(true);
  });

  it("detecta una suma distinta de 100 %", () => {
    expect(participacionCompleta(["45", "35", "15"])).toBe(false);
    expect(participacionCompleta(["45", "35", "20.01"])).toBe(false);
    expect(participacionCompleta(["45", "35", "20"])).toBe(true);
  });

  it("sin líneas la participación no está completa", () => {
    expect(participacionCompleta([])).toBe(false);
  });
});
