import type { Periodo } from "@/lib/calculo";

/** Convierte una lista de unidades en períodos con X = 1..n. */
export const periodos = (...unidades: number[]): Periodo[] => unidades.map((u, i) => ({ x: i + 1, unidades: u }));

/** Caso 1 – Calzados Andinos (mensual), enero a mayo, en pares. h = 3. */
export const CASO_1 = {
  periodos: periodos(850, 920, 980, 1080, 1170),
  participaciones: ["45", "35", "20"],
  unidadMedida: "pares",
  horizonte: 3,
};

/** Caso 2 – empresa ficticia (trimestral). h = 4. */
export const CASO_2 = {
  periodos: periodos(210, 230, 228, 255, 270, 281),
  participaciones: ["40", "30", "20", "10"],
  unidadMedida: "unidades",
  horizonte: 4,
};
