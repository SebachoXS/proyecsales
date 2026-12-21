import { aDecimal, type ValorNumerico } from "@/lib/calculo/decimal";

/** Espacio fino no separable: separador de miles que no parte el número en dos líneas. */
export const SEPARADOR_MILES = "\u202F";
export const SEPARADOR_DECIMAL = ",";

/**
 * Formatea un número con coma decimal y espacio fino como separador de miles:
 * 1240 → "1 240"; 14.342857 → "14,3429"; 152262 → "152 262,00".
 * Redondea con decimal.js (HALF_UP). No depende de Intl: es-EC usa punto para miles.
 */
export function formatearNumero(
  valor: ValorNumerico,
  decimales: number,
  opciones: { recortarCeros?: boolean } = {},
): string {
  const texto = aDecimal(valor).toFixed(decimales); // Decimal.toFixed: seguro, HALF_UP
  let [entero, fraccion = ""] = texto.split(".");

  let negativo = entero.startsWith("-");
  if (negativo) entero = entero.slice(1);
  if (/^0*$/.test(entero) && /^0*$/.test(fraccion)) negativo = false; // evita "-0"

  if (opciones.recortarCeros) fraccion = fraccion.replace(/0+$/, "");
  const enteroAgrupado = entero.replace(/\B(?=(\d{3})+(?!\d))/g, SEPARADOR_MILES);

  return (negativo ? "-" : "") + enteroAgrupado + (fraccion ? SEPARADOR_DECIMAL + fraccion : "");
}

/** Unidades enteras: "1 240". */
export function formatearEntero(valor: ValorNumerico): string {
  return formatearNumero(valor, 0);
}

/** Coeficientes a y b: hasta 4 decimales, sin ceros sobrantes ("80", "14,3429"). */
export function formatearCoeficiente(valor: ValorNumerico): string {
  return formatearNumero(valor, 4, { recortarCeros: true });
}

/** Valores en moneda: siempre 2 decimales ("12,50"). */
export function formatearMoneda(valor: ValorNumerico): string {
  return formatearNumero(valor, 2);
}

/** Porcentajes: hasta 2 decimales y el símbolo "%" ("45 %", "33,33 %"). */
export function formatearPorcentaje(valor: ValorNumerico): string {
  return `${formatearNumero(valor, 2, { recortarCeros: true })}\u00A0%`;
}
