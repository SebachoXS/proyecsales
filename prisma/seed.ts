/**
 * Datos de ejemplo para la demo: casos 1 y 2 de referencia.
 * Ejecutar con: npm run db:seed   (o: npx prisma db seed)
 * Es idempotente: borra y vuelve a crear solo estas dos empresas.
 */
import { PrismaClient, TipoPeriodo } from "@prisma/client";
import { normalizarNombre } from "../lib/texto";

const prisma = new PrismaClient();

type Caso = {
  empresa: { nombre: string; unidadMedida: string };
  escenario: { nombre: string; tipoPeriodo: TipoPeriodo; horizonte: number };
  ventas: [etiqueta: string, unidades: number][];
  lineas: [nombre: string, participacion: string, precio: string][];
};

const CASOS: Caso[] = [
  {
    // Caso 1 – resultado esperado: Y = 760 + 80X; proyección 1 240 / 1 320 / 1 400 (total 3 960)
    empresa: { nombre: "Calzados Andinos", unidadMedida: "pares" },
    escenario: { nombre: "Caso 1 – Mensual", tipoPeriodo: TipoPeriodo.MENSUAL, horizonte: 3 },
    ventas: [
      ["Enero", 850],
      ["Febrero", 920],
      ["Marzo", 980],
      ["Abril", 1080],
      ["Mayo", 1170],
    ],
    lineas: [
      ["Damas", "45", "38.00"],
      ["Caballeros", "35", "45.00"],
      ["Niños", "20", "28.00"],
    ],
  },
  {
    // Caso 2 – resultado esperado: b = 14,3429; a = 195,4667; proyección 296 / 310 / 325 / 339 (total 1 270)
    empresa: { nombre: "Empresa Ficticia", unidadMedida: "unidades" },
    escenario: { nombre: "Caso 2 – Trimestral", tipoPeriodo: TipoPeriodo.TRIMESTRAL, horizonte: 4 },
    // Supuesto: etiquetas de trimestre ilustrativas (el caso no indica fechas).
    ventas: [
      ["T1", 210],
      ["T2", 230],
      ["T3", 228],
      ["T4", 255],
      ["T5", 270],
      ["T6", 281],
    ],
    lineas: [
      ["A", "40", "12.50"],
      ["B", "30", "8.00"],
      ["C", "20", "20.00"],
      ["D", "10", "5.75"],
    ],
  },
];

async function main() {
  for (const caso of CASOS) {
    const nombreNormalizado = normalizarNombre(caso.empresa.nombre);
    await prisma.empresa.deleteMany({ where: { nombreNormalizado } }); // en cascada: escenarios, ventas, líneas

    const empresa = await prisma.empresa.create({
      data: { ...caso.empresa, nombreNormalizado, moneda: "USD" },
    });

    await prisma.escenario.create({
      data: {
        empresaId: empresa.id,
        ...caso.escenario,
        nombreNormalizado: normalizarNombre(caso.escenario.nombre),
        ventas: {
          create: caso.ventas.map(([etiqueta, unidades], i) => ({ x: i + 1, etiqueta, unidades })),
        },
        lineas: {
          create: caso.lineas.map(([nombre, participacion, precio], orden) => ({
            nombre,
            participacion,
            precio,
            orden,
          })),
        },
      },
    });

    console.log(`✔ ${caso.empresa.nombre}: ${caso.escenario.nombre}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
