import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { guardarLineas } from "./actions";
import { TablaLineas } from "./TablaLineas";

export const dynamic = "force-dynamic";

/** HU-06 – Líneas de producto con participación y precio. */
export default async function LineasPage({ params }: { params: Promise<{ escenarioId: string }> }) {
  const { escenarioId } = await params;
  const escenario = await prisma.escenario.findUnique({
    where: { id: Number(escenarioId) },
    include: { empresa: true, lineas: { orderBy: { orden: "asc" } } },
  });
  if (!escenario) notFound();

  const filas = escenario.lineas.map((l) => ({
    id: l.id,
    nombre: l.nombre,
    participacion: l.participacion.toString(),
    precio: l.precio.toFixed(2),
  }));

  return (
    <div className="tarjeta">
      <h2 style={{ marginTop: 0 }}>Líneas de producto</h2>
      <p className="ayuda">
        Registra cada línea con su participación en las ventas (%) y su precio unitario. La participación se
        ingresa manualmente y debe sumar 100 %.
      </p>
      <TablaLineas
        accion={guardarLineas.bind(null, escenario.id)}
        filasIniciales={filas}
        moneda={escenario.empresa.moneda}
      />
    </div>
  );
}
