import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { actualizarEscenario } from "@/app/escenarios/actions";
import { EscenarioForm } from "@/app/escenarios/EscenarioForm";

export const dynamic = "force-dynamic";

/** HU-03 – Datos del escenario (tipo de período y horizonte). */
export default async function EscenarioPage({ params }: { params: Promise<{ escenarioId: string }> }) {
  const { escenarioId } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id: Number(escenarioId) },
    include: { _count: { select: { ventas: true } } },
  });
  if (!escenario) notFound();

  return (
    <div className="tarjeta">
      <EscenarioForm
        accion={actualizarEscenario.bind(null, escenario.id)}
        inicial={{
          nombre: escenario.nombre,
          tipoPeriodo: escenario.tipoPeriodo,
          horizonte: String(escenario.horizonte),
        }}
        tipoBloqueado={escenario._count.ventas > 0}
        textoBoton="Guardar cambios"
      />
    </div>
  );
}
