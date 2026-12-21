import { describe, expect, it } from "vitest";
import {
  calcularCoeficientes,
  calcularPresupuesto,
  calcularSumatorias,
  interpretarTendencia,
  ecuacionTexto,
  D,
} from "@/lib/calculo";
import { formatearCoeficiente } from "@/lib/formato";
import { CASO_1, CASO_2, periodos } from "./casos";

describe("HU-07 – Caso 1: Calzados Andinos (TI-07.2)", () => {
  const s = calcularSumatorias(CASO_1.periodos);
  const c = calcularCoeficientes(s);

  it("PA-07.1: sumatorias ΣX = 15, ΣY = 5 000, ΣX² = 55, ΣXY = 15 800", () => {
    expect(s.n).toBe(5);
    expect(s.sumaX.toNumber()).toBe(15);
    expect(s.sumaY.toNumber()).toBe(5000);
    expect(s.sumaX2.toNumber()).toBe(55);
    expect(s.sumaXY.toNumber()).toBe(15800);
  });

  it("PA-07.2: b = 80, a = 760 y ecuación Y = 760 + 80X", () => {
    expect(c.b.toString()).toBe("80");
    expect(c.a.toString()).toBe("760");
    expect(ecuacionTexto(c)).toBe("Y = 760 + 80X");
  });

  it("PA-07.2: interpretación con la unidad de la empresa", () => {
    expect(interpretarTendencia(c, "pares")).toBe("Cada período se venden en promedio 80 pares más.");
  });
});

describe("HU-07 – Caso 2: empresa ficticia (TI-07.2)", () => {
  const s = calcularSumatorias(CASO_2.periodos);
  const c = calcularCoeficientes(s);

  it("sumatorias n = 6, ΣX = 21, ΣY = 1 474, ΣX² = 91, ΣXY = 5 410", () => {
    expect(s.n).toBe(6);
    expect(s.sumaX.toNumber()).toBe(21);
    expect(s.sumaY.toNumber()).toBe(1474);
    expect(s.sumaX2.toNumber()).toBe(91);
    expect(s.sumaXY.toNumber()).toBe(5410);
  });

  it("PA-07.3: b = 14,3429 y a = 195,4667 en pantalla", () => {
    expect(formatearCoeficiente(c.b)).toBe("14,3429");
    expect(formatearCoeficiente(c.a)).toBe("195,4667");
  });

  it("PA-07.3: precisión completa en el cálculo (b = 1506/105, a = 1172,8/6)", () => {
    expect(c.b.toFixed(12)).toBe("14.342857142857");
    expect(c.a.toFixed(12)).toBe("195.466666666667");
    expect(c.b.eq(new D(1506).dividedBy(105))).toBe(true);
  });

  it("ecuación Y = 195,4667 + 14,3429X", () => {
    expect(ecuacionTexto(c)).toBe("Y = 195,4667 + 14,3429X");
  });
});

describe("HU-07 – interpretación de b", () => {
  it("b negativa: unidades menos", () => {
    const c = calcularCoeficientes(calcularSumatorias(periodos(100, 80, 60, 40, 20)));
    expect(c.b.toString()).toBe("-20");
    expect(c.a.toString()).toBe("120");
    expect(ecuacionTexto(c)).toBe("Y = 120 − 20X");
    expect(interpretarTendencia(c, "unidades")).toBe("Cada período se venden en promedio 20 unidades menos.");
  });

  it("b = 0: las ventas se mantienen constantes", () => {
    const c = calcularCoeficientes(calcularSumatorias(periodos(500, 500, 500, 500, 500)));
    expect(c.b.isZero()).toBe(true);
    expect(interpretarTendencia(c, "kg")).toBe("Las ventas se mantienen constantes en 500 kg por período.");
  });
});

describe("Casos de error: bloqueo del cálculo", () => {
  it("CP-12 / PA-07.4: menos de 5 períodos bloquea el cálculo", () => {
    const r = calcularPresupuesto({ ...CASO_1, periodos: periodos(850, 920, 980, 1080) });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.motivos.map((m) => m.codigo)).toEqual(["CP-12"]);
      expect(r.motivos[0].mensaje).toBe(
        "Se necesitan al menos 5 períodos históricos para calcular; el escenario tiene 4.",
      );
    }
  });

  it("CP-11 / PA-06.2: participación ≠ 100 % bloquea el cálculo", () => {
    const r = calcularPresupuesto({ ...CASO_1, participaciones: ["45", "35", "15"] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.motivos.map((m) => m.codigo)).toEqual(["CP-11"]);
      expect(r.motivos[0].mensaje).toBe("La participación de las líneas suma 95\u00A0% y debe sumar exactamente 100 %.");
    }
  });

  it("CP-11: un escenario sin líneas también bloquea el cálculo", () => {
    const r = calcularPresupuesto({ ...CASO_1, participaciones: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivos[0].codigo).toBe("CP-11");
  });

  it("CP-11 y CP-12 a la vez: se muestran ambos motivos", () => {
    const r = calcularPresupuesto({ ...CASO_1, periodos: periodos(1, 2, 3), participaciones: ["50"] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivos.map((m) => m.codigo)).toEqual(["CP-12", "CP-11"]);
  });

  it("X no consecutiva bloquea el cálculo", () => {
    const conHueco = [1, 2, 3, 5, 6].map((x) => ({ x, unidades: 100 }));
    const r = calcularPresupuesto({ ...CASO_1, periodos: conHueco });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivos.map((m) => m.codigo)).toEqual(["X_NO_CONSECUTIVA"]);
  });

  it("con datos válidos el cálculo no se bloquea", () => {
    const r = calcularPresupuesto(CASO_1);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.ecuacion).toBe("Y = 760 + 80X");
  });
});
