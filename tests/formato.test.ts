import { describe, expect, it } from "vitest";
import {
  formatearCoeficiente,
  formatearEntero,
  formatearMoneda,
  formatearNumero,
  formatearPorcentaje,
} from "@/lib/formato";

const S = "\u202F"; // espacio fino no separable

describe("lib/formato – coma decimal y espacio de miles", () => {
  it("agrupa los miles con espacio fino", () => {
    expect(formatearEntero(1240)).toBe(`1${S}240`);
    expect(formatearEntero(5000)).toBe(`5${S}000`);
    expect(formatearEntero(15800)).toBe(`15${S}800`);
    expect(formatearEntero(999)).toBe("999");
    expect(formatearEntero(1234567)).toBe(`1${S}234${S}567`);
  });

  it("usa coma decimal", () => {
    expect(formatearMoneda("152262")).toBe(`152${S}262,00`);
    expect(formatearMoneda("12.5")).toBe("12,50");
  });

  it("muestra los coeficientes con hasta 4 decimales (PA-07.3)", () => {
    expect(formatearCoeficiente("14.342857142857142857")).toBe("14,3429");
    expect(formatearCoeficiente("195.466666666666666667")).toBe("195,4667");
    expect(formatearCoeficiente(80)).toBe("80");
    expect(formatearCoeficiente(760)).toBe("760");
  });

  it("redondea HALF_UP también al mostrar", () => {
    expect(formatearNumero("2.5", 0)).toBe("3");
    expect(formatearNumero("-2.5", 0)).toBe("-3");
    expect(formatearNumero("0.00005", 4)).toBe("0,0001");
  });

  it("no muestra '-0'", () => {
    expect(formatearNumero("-0.00001", 4)).toBe("0,0000");
    expect(formatearEntero("-0.4")).toBe("0");
  });

  it("formatea negativos con miles", () => {
    expect(formatearEntero(-1240)).toBe(`-1${S}240`);
  });

  it("formatea porcentajes", () => {
    expect(formatearPorcentaje("45.00")).toBe("45\u00A0%");
    expect(formatearPorcentaje("33.33")).toBe("33,33\u00A0%");
  });
});
