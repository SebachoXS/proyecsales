export const TIPOS_PERIODO = ["SEMANAL", "MENSUAL", "TRIMESTRAL", "ANUAL"] as const;
export type TipoPeriodoClave = (typeof TIPOS_PERIODO)[number];

export const NOMBRE_TIPO_PERIODO: Record<TipoPeriodoClave, string> = {
  SEMANAL: "Semanal",
  MENSUAL: "Mensual",
  TRIMESTRAL: "Trimestral",
  ANUAL: "Anual",
};

export const HORIZONTE_MIN = 1;
export const HORIZONTE_MAX = 12;
export const HORIZONTE_POR_DEFECTO = 3;
