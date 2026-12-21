-- CreateEnum
CREATE TYPE "TipoPeriodo" AS ENUM ('SEMANAL', 'MENSUAL', 'TRIMESTRAL', 'ANUAL');

-- CreateEnum
CREATE TYPE "Moneda" AS ENUM ('USD');

-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ANALISTA', 'GERENTE');

-- CreateTable
CREATE TABLE "usuario" (
    "id" SERIAL NOT NULL,
    "correo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "hash_contrasena" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'ANALISTA',
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "empresa" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombre_normalizado" TEXT NOT NULL,
    "unidad_medida" TEXT NOT NULL,
    "moneda" "Moneda" NOT NULL DEFAULT 'USD',
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "empresa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "escenario" (
    "id" SERIAL NOT NULL,
    "id_empresa" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombre_normalizado" TEXT NOT NULL,
    "tipo_periodo" "TipoPeriodo" NOT NULL,
    "horizonte" INTEGER NOT NULL DEFAULT 3,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "escenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venta_historica" (
    "id" SERIAL NOT NULL,
    "id_escenario" INTEGER NOT NULL,
    "x" INTEGER NOT NULL,
    "etiqueta" TEXT NOT NULL DEFAULT '',
    "unidades" INTEGER NOT NULL,

    CONSTRAINT "venta_historica_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "linea_producto" (
    "id" SERIAL NOT NULL,
    "id_escenario" INTEGER NOT NULL,
    "id_padre" INTEGER,
    "nombre" TEXT NOT NULL,
    "participacion" DECIMAL(5,2) NOT NULL,
    "precio" DECIMAL(12,2) NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "linea_producto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_correo_key" ON "usuario"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "empresa_nombre_normalizado_key" ON "empresa"("nombre_normalizado");

-- CreateIndex
CREATE UNIQUE INDEX "escenario_id_empresa_nombre_normalizado_key" ON "escenario"("id_empresa", "nombre_normalizado");

-- CreateIndex
CREATE UNIQUE INDEX "venta_historica_id_escenario_x_key" ON "venta_historica"("id_escenario", "x");

-- CreateIndex
CREATE INDEX "linea_producto_id_escenario_idx" ON "linea_producto"("id_escenario");

-- CreateIndex
CREATE INDEX "linea_producto_id_padre_idx" ON "linea_producto"("id_padre");

-- AddForeignKey
ALTER TABLE "escenario" ADD CONSTRAINT "escenario_id_empresa_fkey" FOREIGN KEY ("id_empresa") REFERENCES "empresa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta_historica" ADD CONSTRAINT "venta_historica_id_escenario_fkey" FOREIGN KEY ("id_escenario") REFERENCES "escenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "linea_producto" ADD CONSTRAINT "linea_producto_id_escenario_fkey" FOREIGN KEY ("id_escenario") REFERENCES "escenario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "linea_producto" ADD CONSTRAINT "linea_producto_id_padre_fkey" FOREIGN KEY ("id_padre") REFERENCES "linea_producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
