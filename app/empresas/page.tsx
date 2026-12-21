import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { crearEmpresa } from "./actions";
import { EmpresaForm } from "./EmpresaForm";

export const dynamic = "force-dynamic";

/** HU-02 – Listado y registro de empresas (PA-02.1). */
export default async function EmpresasPage() {
  const empresas = await prisma.empresa.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { escenarios: true } } },
  });

  return (
    <>
      <h1>Empresas</h1>
      <p className="ayuda">Registra cada empresa con su unidad de medida y su moneda.</p>

      <h2>Empresas registradas</h2>
      {empresas.length === 0 ? (
        <p className="vacio">Todavía no hay empresas registradas.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Unidad de medida</th>
              <th>Moneda</th>
              <th className="num">Escenarios</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empresas.map((e) => (
              <tr key={e.id}>
                <td>
                  <Link href={`/empresas/${e.id}/escenarios`}>{e.nombre}</Link>
                </td>
                <td>{e.unidadMedida}</td>
                <td>{e.moneda}</td>
                <td className="num">{e._count.escenarios}</td>
                <td>
                  <div className="acciones">
                    <Link href={`/empresas/${e.id}/escenarios`}>Escenarios</Link>
                    <Link href={`/empresas/${e.id}/editar`}>Editar</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Registrar empresa</h2>
      <div className="tarjeta">
        <EmpresaForm accion={crearEmpresa} textoBoton="Registrar empresa" />
      </div>
    </>
  );
}
