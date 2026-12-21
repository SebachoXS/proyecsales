import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { actualizarEmpresa } from "../../actions";
import { EmpresaForm } from "../../EmpresaForm";

export const dynamic = "force-dynamic";

/** HU-02 – Edición de empresa (PA-02.1). */
export default async function EditarEmpresaPage({ params }: { params: Promise<{ empresaId: string }> }) {
  const { empresaId } = await params;
  const id = Number(empresaId);
  if (!Number.isInteger(id)) notFound();

  const empresa = await prisma.empresa.findUnique({ where: { id } });
  if (!empresa) notFound();

  return (
    <>
      <div className="migas">
        <Link href="/empresas">Empresas</Link> › {empresa.nombre} › Editar
      </div>
      <h1>Editar empresa</h1>
      <div className="tarjeta">
        <EmpresaForm
          accion={actualizarEmpresa.bind(null, empresa.id)}
          inicial={{ nombre: empresa.nombre, unidadMedida: empresa.unidadMedida, moneda: empresa.moneda }}
          textoBoton="Guardar cambios"
        />
      </div>
    </>
  );
}
