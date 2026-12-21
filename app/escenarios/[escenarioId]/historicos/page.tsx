import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { guardarHistoricos } from "./actions";
import { TablaHistoricos } from "./TablaHistoricos";

export const dynamic = "force-dynamic";

/** HU-04 – Ventas históricas del escenario. */
export default async function HistoricosPage({ params }: { params: Promise<{ escenarioId: string }> }) {
  const { escenarioId } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id: Number(escenarioId) },
    include: {
      empresa: true,
      ventas: { orderBy: { x: "asc" }, select: { id: true, x: true, etiqueta: true, unidades: true } },
    },
  });
  if (!escenario) notFound();

  return (
    <div className="tarjeta">
      <h2 style={{ marginTop: 0 }}>Ventas históricas</h2>
      <p className="ayuda">
        Ingresa las unidades vendidas de cada período en orden cronológico, del más antiguo al más reciente.
      </p>
      <TablaHistoricos
        accion={guardarHistoricos.bind(null, escenario.id)}
        filasIniciales={escenario.ventas}
        unidadMedida={escenario.empresa.unidadMedida}
      />
    </div>
  );
}
