import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { calcularPresupuesto, D } from "@/lib/calculo";
import { formatearCoeficiente, formatearEntero } from "@/lib/formato";

export const dynamic = "force-dynamic";

/** HU-07 – Ejecuta el cálculo y muestra sumatorias, a, b, ecuación e interpretación (TI-07.3). */
export default async function ResultadosPage({ params }: { params: Promise<{ escenarioId: string }> }) {
  const { escenarioId } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id: Number(escenarioId) },
    include: {
      empresa: true,
      ventas: { orderBy: { x: "asc" } },
      lineas: { orderBy: { orden: "asc" } },
    },
  });
  if (!escenario) notFound();

  const unidad = escenario.empresa.unidadMedida;
  const resultado = calcularPresupuesto({
    periodos: escenario.ventas.map((v) => ({ x: v.x, unidades: v.unidades })),
    participaciones: escenario.lineas.map((l) => l.participacion.toString()),
    unidadMedida: unidad,
  });

  if (!resultado.ok) {
    return (
      <div className="tarjeta">
        <h2 style={{ marginTop: 0 }}>No se puede calcular</h2>
        <div className="mensaje mensaje-error" role="alert">
          El cálculo está bloqueado por los siguientes motivos:
          <ul>
            {resultado.motivos.map((m) => (
              <li key={m.codigo}>
                <strong>{m.codigo === "X_NO_CONSECUTIVA" ? "Períodos" : m.codigo}:</strong> {m.mensaje}
              </li>
            ))}
          </ul>
        </div>
        <div className="acciones">
          <Link className="boton boton-secundario" href={`/escenarios/${escenario.id}/historicos`}>
            Ir a ventas históricas
          </Link>
          <Link className="boton boton-secundario" href={`/escenarios/${escenario.id}/lineas`}>
            Ir a líneas de producto
          </Link>
        </div>
      </div>
    );
  }

  const { sumatorias: s, coeficientes: c } = resultado;

  return (
    <>
      <div className="tarjeta">
        <h2 style={{ marginTop: 0 }}>Ecuación de tendencia (mínimos cuadrados)</h2>
        <p className="ecuacion">{resultado.ecuacion}</p>
        <p>{resultado.interpretacion}</p>
        <div className="rejilla">
          <div className="dato">
            <span>b (pendiente)</span>
            <strong>{formatearCoeficiente(c.b)}</strong>
          </div>
          <div className="dato">
            <span>a (intersección)</span>
            <strong>{formatearCoeficiente(c.a)}</strong>
          </div>
        </div>
        <p className="ayuda">
          b = (n·ΣXY − ΣX·ΣY) / (n·ΣX² − (ΣX)²) · a = (ΣY − b·ΣX) / n. Se muestran hasta 4 decimales; el
          cálculo usa precisión completa.
        </p>
      </div>

      <div className="tarjeta">
        <h2 style={{ marginTop: 0 }}>Sumatorias</h2>
        <div className="rejilla">
          <div className="dato">
            <span>n</span>
            <strong>{s.n}</strong>
          </div>
          <div className="dato">
            <span>ΣX</span>
            <strong>{formatearEntero(s.sumaX)}</strong>
          </div>
          <div className="dato">
            <span>ΣY ({unidad})</span>
            <strong>{formatearEntero(s.sumaY)}</strong>
          </div>
          <div className="dato">
            <span>ΣX²</span>
            <strong>{formatearEntero(s.sumaX2)}</strong>
          </div>
          <div className="dato">
            <span>ΣXY</span>
            <strong>{formatearEntero(s.sumaXY)}</strong>
          </div>
        </div>

        <h2>Tabla de cálculo</h2>
        <table>
          <thead>
            <tr>
              <th>Período</th>
              <th className="num">X</th>
              <th className="num">Y ({unidad})</th>
              <th className="num">X²</th>
              <th className="num">XY</th>
            </tr>
          </thead>
          <tbody>
            {escenario.ventas.map((v) => (
              <tr key={v.id}>
                <td>{v.etiqueta || `Período ${v.x}`}</td>
                <td className="num">{v.x}</td>
                <td className="num">{formatearEntero(v.unidades)}</td>
                <td className="num">{formatearEntero(v.x * v.x)}</td>
                <td className="num">{formatearEntero(new D(v.x).times(v.unidades))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Σ (n = {s.n})</td>
              <td className="num">{formatearEntero(s.sumaX)}</td>
              <td className="num">{formatearEntero(s.sumaY)}</td>
              <td className="num">{formatearEntero(s.sumaX2)}</td>
              <td className="num">{formatearEntero(s.sumaXY)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
