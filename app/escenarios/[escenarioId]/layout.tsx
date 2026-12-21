import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NOMBRE_TIPO_PERIODO } from "@/lib/periodos";
import { duplicarEscenario } from "@/app/escenarios/actions";
import { BotonDuplicar } from "@/app/escenarios/BotonDuplicar";
import { Pestanas } from "./Pestanas";

export const dynamic = "force-dynamic";

export default async function EscenarioLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ escenarioId: string }>;
}) {
  const { escenarioId } = await params;
  const id = Number(escenarioId);
  if (!Number.isInteger(id)) notFound();

  const escenario = await prisma.escenario.findUnique({ where: { id }, include: { empresa: true } });
  if (!escenario) notFound();

  return (
    <>
      <div className="migas">
        <Link href="/empresas">Empresas</Link> ›{" "}
        <Link href={`/empresas/${escenario.empresaId}/escenarios`}>{escenario.empresa.nombre}</Link> ›{" "}
        {escenario.nombre}
      </div>
      <div className="acciones" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>{escenario.nombre}</h1>
          <p className="ayuda">
            {NOMBRE_TIPO_PERIODO[escenario.tipoPeriodo]} · Horizonte {escenario.horizonte} · Unidad:{" "}
            {escenario.empresa.unidadMedida} · Moneda: {escenario.empresa.moneda}
          </p>
        </div>
        <BotonDuplicar accion={duplicarEscenario.bind(null, escenario.id)} />
      </div>
      <Pestanas escenarioId={escenario.id} />
      {children}
    </>
  );
}
