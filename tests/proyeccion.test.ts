import { describe, expect, it } from "vitest";
import {
  advertenciasProyeccion,
  calcularCoeficientes,
  calcularPresupuesto,
  calcularSumatorias,
  proyectarUnidades,
  redondearHalfUp,
  totalProyeccion,
  D,
} from "@/lib/calculo";
import { CASO_1, CASO_2, periodos } from "./casos";

const unidades = (filas: { unidades: { toNumber(): number } }[]) => filas.map((f) => f.unidades.toNumber());

describe("HU-08 – redondeo HALF_UP (PA-08.3)", () => {
  it("0,5 se redondea hacia arriba, no al par (no bancario)", () => {
    expect(redondearHalfUp("0.5").toNumber()).toBe(1);
    expect(redondearHalfUp("1.5").toNumber()).toBe(2);
    expect(redondearHalfUp("2.5").toNumber()).toBe(3); // bancario daría 2
    expect(redondearHalfUp("1239.5").toNumber()).toBe(1240);
  });

  it("los negativos se redondean alejándose de cero: −2,5 → −3 (Math.round daría −2)", () => {
    expect(redondearHalfUp("-2.5").toNumber()).toBe(-3);
    expect(redondearHalfUp("-2.4").toNumber()).toBe(-2);
  });

  it("valores por debajo de ,5 bajan", () => {
    expect(redondearHalfUp("1239.4999999").toNumber()).toBe(1239);
    expect(redondearHalfUp("295.8666").toNumber()).toBe(296);
  });

  it("no devuelve −0", () => {
    expect(Object.is(redondearHalfUp("-0.4").toNumber(), 0)).toBe(true);
  });

  it("un valor exacto de 1 239,5 en la proyección da 1 240", () => {
    const filas = proyectarUnidades({ a: new D("1199.5"), b: new D(10) }, 3, 1); // X = 4 → 1239,5
    expect(filas[0].valorExacto.toString()).toBe("1239.5");
    expect(filas[0].unidades.toNumber()).toBe(1240);
  });
});

describe("HU-08 – Caso 1 con h = 3 (PA-08.1)", () => {
  const c = calcularCoeficientes(calcularSumatorias(CASO_1.periodos));
  const filas = proyectarUnidades(c, 5, 3);

  it("proyecta X = 6, 7, 8 → 1 240, 1 320, 1 400", () => {
    expect(filas.map((f) => f.x)).toEqual([6, 7, 8]);
    expect(unidades(filas)).toEqual([1240, 1320, 1400]);
  });

  it("total 3 960", () => {
    expect(totalProyeccion(filas).toNumber()).toBe(3960);
  });
});

describe("HU-08 – Caso 2 con h = 4 (PA-08.2)", () => {
  const c = calcularCoeficientes(calcularSumatorias(CASO_2.periodos));
  const filas = proyectarUnidades(c, 6, 4);

  it("proyecta X = 7..10 → 296, 310, 325, 339", () => {
    expect(filas.map((f) => f.x)).toEqual([7, 8, 9, 10]);
    expect(unidades(filas)).toEqual([296, 310, 325, 339]);
  });

  it("el total es la suma de las unidades redondeadas: 1 270 (no la suma sin redondear)", () => {
    expect(totalProyeccion(filas).toNumber()).toBe(1270);
    // Nota: el prompt v3 decía "1 270,52"; la suma sin redondear real es 4a + 34b = 1 269,52.
    const sinRedondear = filas.reduce((t, f) => t.plus(f.valorExacto), new D(0));
    expect(sinRedondear.toFixed(2)).toBe("1269.52");
  });
});

describe("HU-08 – proyección negativa", () => {
  const c = calcularCoeficientes(calcularSumatorias(periodos(100, 80, 60, 40, 20)));
  const filas = proyectarUnidades(c, 5, 3);

  it("100, 80, 60, 40, 20 con h = 3 → 0, −20, −40 (no se reemplazan por cero)", () => {
    expect(c.b.toNumber()).toBe(-20);
    expect(c.a.toNumber()).toBe(120);
    expect(unidades(filas)).toEqual([0, -20, -40]);
  });

  it("el 0 es válido; −20 y −40 se marcan como no válidos", () => {
    expect(filas.map((f) => f.valida)).toEqual([true, false, false]);
  });

  it("el total excluye las negativas: 0", () => {
    expect(totalProyeccion(filas).toNumber()).toBe(0);
  });

  it("muestra una advertencia por cada proyección negativa", () => {
    const avisos = advertenciasProyeccion(filas, "unidades");
    expect(avisos).toHaveLength(2);
    expect(avisos[0]).toBe(
      "La proyección del período X = 7 es negativa (-20 unidades): no se acepta como venta válida y se excluye del total.",
    );
  });
});

describe("HU-08 – horizonte", () => {
  const c = calcularCoeficientes(calcularSumatorias(CASO_1.periodos));

  it("advierte mayor incertidumbre si h > 6 (Supuesto)", () => {
    expect(advertenciasProyeccion(proyectarUnidades(c, 5, 6), "pares")).toEqual([]);
    const avisos = advertenciasProyeccion(proyectarUnidades(c, 5, 7), "pares");
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatch(/mayor incertidumbre/);
  });

  it("rechaza horizontes fuera de 1..12", () => {
    expect(() => proyectarUnidades(c, 5, 0)).toThrow();
    expect(() => proyectarUnidades(c, 5, 13)).toThrow();
    expect(proyectarUnidades(c, 5, 12)).toHaveLength(12);
  });
});

describe("Motor completo (calcularPresupuesto)", () => {
  it("caso 1 de extremo a extremo", () => {
    const r = calcularPresupuesto(CASO_1);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.ecuacion).toBe("Y = 760 + 80X");
      expect(unidades(r.proyeccion.filas)).toEqual([1240, 1320, 1400]);
      expect(r.proyeccion.total.toNumber()).toBe(3960);
      expect(r.proyeccion.advertencias).toEqual([]);
    }
  });

  it("caso 2 de extremo a extremo", () => {
    const r = calcularPresupuesto(CASO_2);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.ecuacion).toBe("Y = 195,4667 + 14,3429X");
      expect(unidades(r.proyeccion.filas)).toEqual([296, 310, 325, 339]);
      expect(r.proyeccion.total.toNumber()).toBe(1270);
    }
  });
});
