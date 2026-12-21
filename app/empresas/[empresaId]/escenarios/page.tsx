import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NOMBRE_TIPO_PERIODO } from "@/lib/periodos";
import { crearEscenario, duplicarEscenario } from "@/app/escenarios/actions";
import { EscenarioForm } from "@/app/escenarios/EscenarioForm";
import { BotonDuplicar } from "@/app/escenarios/BotonDuplicar";

export const dynamic = "force-dynamic";

/** HU-03 – Escenarios de una empresa (PA-03.1, PA-03.2, PA-03.3). */
export default async function EscenariosPage({ params }: { params: Promise<{ empresaId: string }> }) {
  const { empresaId } = await params;
  const id = Number(empresaId);
  if (!Number.isInteger(id)) notFound();

  const empresa = await prisma.empresa.findUnique({
    where: { id },
    include: {
      escenarios: {
        orderBy: { creadoEn: "asc" },
        include: { _count: { select: { ventas: true, lineas: true } } },
      },
    },
  });
  if (!empresa) notFound();

  return (
    <>
      <div className="migas">
        <Link href="/empresas">Empresas</Link> › {empresa.nombre}
      </div>
      <h1>Escenarios de {empresa.nombre}</h1>
      <p className="ayuda">
        Unidad de medida: <strong>{empresa.unidadMedida}</strong> · Moneda: <strong>{empresa.moneda}</strong>
      </p>

      <h2>Escenarios</h2>
      {empresa.escenarios.length === 0 ? (
        <p className="vacio">La empresa todavía no tiene escenarios.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo de período</th>
              <th className="num">Horizonte</th>
              <th className="num">Períodos históricos</th>
              <th className="num">Líneas</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empresa.escenarios.map((e) => (
              <tr key={e.id}>
                <td>
                  <Link href={`/escenarios/${e.id}`}>{e.nombre}</Link>
                </td>
                <td>{NOMBRE_TIPO_PERIODO[e.tipoPeriodo]}</td>
                <td className="num">{e.horizonte}</td>
                <td className="num">{e._count.ventas}</td>
                <td className="num">{e._count.lineas}</td>
                <td>
                  <div className="acciones">
                    <Link href={`/escenarios/${e.id}`}>Abrir</Link>
                    <BotonDuplicar accion={duplicarEscenario.bind(null, e.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Crear escenario</h2>
      <div className="tarjeta">
        <EscenarioForm accion={crearEscenario.bind(null, empresa.id)} textoBoton="Crear escenario" />
      </div>
    </>
  );
}
