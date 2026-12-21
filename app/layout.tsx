import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProyecSales",
  description: "Presupuesto de ventas por mínimos cuadrados",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <header className="cabecera">
          <Link href="/empresas" className="marca">
            ProyecSales
          </Link>
          <span className="subtitulo">Presupuesto de ventas por mínimos cuadrados</span>
        </header>
        <main className="contenido">{children}</main>
      </body>
    </html>
  );
}
