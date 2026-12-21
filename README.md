# ProyecSales

Sistema multiempresa de **presupuesto de ventas por mínimos cuadrados**. Proyecto integrador ESPOCH (PAO 6): Computación Móvil × Presupuestos.

- **Web del analista** (este repositorio): registra empresas, escenarios, ventas históricas y líneas de producto, y obtiene la ecuación de tendencia y la proyección de unidades.
- **ProyecSales API** (`/api/v1`, Sprint 2): API REST con JWT para la app móvil.
- **App Android** del gerente (Kotlin, Jetpack Compose; sprints siguientes): solo consulta.

## Stack

| Capa | Tecnología |
|---|---|
| Web | Next.js 15 (App Router) + TypeScript + React 19, Server Actions |
| Base de datos | PostgreSQL + Prisma 6 |
| Cálculo | `decimal.js` (redondeo HALF_UP, sin coma flotante) |
| Validación | Zod |
| Pruebas | Vitest |
| API (Sprint 2) | Route Handlers + `jose` (JWT) + `bcryptjs` |
| Despliegue (Sprint 3) | Render |

## Puesta en marcha (Windows)

Requisitos: Node.js LTS (≥ 20), Git y PostgreSQL (instalador oficial de Windows).

```powershell
git clone https://github.com/SebachoXS/proyecsales.git
cd proyecsales
npm install

# 1. Crear la base de datos (pide la contraseña del usuario postgres)
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres proyecsales

# 2. Configurar la conexión
Copy-Item .env.example .env
# Edita .env y reemplaza TU_CONTRASENA

# 3. Crear las tablas y cargar los casos 1 y 2
npx prisma migrate deploy
npm run db:seed

# 4. Ejecutar
npm run dev        # http://localhost:3000
npm test           # pruebas del motor (no necesitan base de datos)
```

## Estructura

```
app/                 Pantallas (App Router) y Server Actions
app/api/v1/          Reservado para la ProyecSales API (Sprint 2)
lib/calculo/         Motor de cálculo: funciones puras, sin base de datos
lib/validaciones/    Esquemas Zod de los formularios
lib/formato.ts       Formato numérico (coma decimal, espacio de miles)
lib/prisma.ts        Cliente Prisma
prisma/              Esquema, migraciones y datos de ejemplo (seed)
tests/               Pruebas unitarias (Vitest)
docs/                Modelo de datos y evidencias del sprint
```

## Flujo de trabajo

- `main` siempre compila y pasa las pruebas.
- Una rama por historia: `feature/HU-XX-descripcion` (ítems técnicos: `feature/IT-XX-...`).
- Commits descriptivos en español, p. ej. `HU-02: registro y edición de empresas`.
- Cada rama se integra a `main` mediante un Pull Request revisado.

Documentación: [modelo de datos](docs/modelo-datos.md) · [Sprint 1: evidencias y guion de la Review](docs/SPRINT1_EVIDENCIAS.md).
