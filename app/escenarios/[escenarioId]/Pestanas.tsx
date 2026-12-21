"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PESTANAS = [
  { ruta: "", texto: "Datos del escenario" },
  { ruta: "/historicos", texto: "Ventas históricas" },
  { ruta: "/lineas", texto: "Líneas de producto" },
  { ruta: "/resultados", texto: "Calcular y ver resultados" },
];

export function Pestanas({ escenarioId }: { escenarioId: number }) {
  const ruta = usePathname();
  const base = `/escenarios/${escenarioId}`;
  return (
    <nav className="pestanas">
      {PESTANAS.map((p) => {
        const href = base + p.ruta;
        return (
          <Link key={href} href={href} className={ruta === href ? "activa" : undefined}>
            {p.texto}
          </Link>
        );
      })}
    </nav>
  );
}
