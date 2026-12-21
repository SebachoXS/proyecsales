# Modelo de datos – ProyecSales (Sprint 1)

Fuente: [`prisma/schema.prisma`](../prisma/schema.prisma). Los nombres de tablas y columnas en PostgreSQL están en `snake_case` (`@@map` / `@map`).

```mermaid
erDiagram
    EMPRESA ||--o{ ESCENARIO : "tiene"
    ESCENARIO ||--o{ VENTA_HISTORICA : "registra"
    ESCENARIO ||--o{ LINEA_PRODUCTO : "distribuye en"
    LINEA_PRODUCTO |o--o{ LINEA_PRODUCTO : "id_padre (subcategorías, Sprint 2)"

    EMPRESA {
        int id PK
        string nombre
        string nombre_normalizado UK "minúsculas y sin espacios sobrantes"
        string unidad_medida "p. ej. pares"
        enum moneda "USD"
        datetime creado_en
        datetime actualizado_en
    }
    ESCENARIO {
        int id PK
        int id_empresa FK
        string nombre
        string nombre_normalizado "único por empresa"
        enum tipo_periodo "SEMANAL, MENSUAL, TRIMESTRAL, ANUAL"
        int horizonte "1 a 12, por defecto 3"
        datetime creado_en
        datetime actualizado_en
    }
    VENTA_HISTORICA {
        int id PK
        int id_escenario FK
        int x "1..n, único por escenario"
        string etiqueta "texto libre"
        int unidades "entero >= 0"
    }
    LINEA_PRODUCTO {
        int id PK
        int id_escenario FK
        int id_padre FK "nullable"
        string nombre
        decimal participacion "Decimal(5,2) en %"
        decimal precio "Decimal(12,2) en USD, > 0"
        int orden
    }
    USUARIO {
        int id PK
        string correo UK
        string nombre
        string hash_contrasena "bcryptjs"
        enum rol "ANALISTA, GERENTE"
        datetime creado_en
    }
```

## Decisiones

| Decisión | Motivo |
|---|---|
| `participacion` y `precio` son `Decimal`, nunca `Float` | Evitar errores de coma flotante (PA-06.3, cálculo exacto de la suma = 100 %). |
| `unidades` es `Int` | Los casos 1 y 2 usan enteros. **Supuesto:** se aceptan enteros ≥ 0. |
| `nombre_normalizado` con índice único | Rechazar empresas duplicadas sin distinguir mayúsculas ni espacios (PA-02.2). |
| `x` única por escenario | Garantiza X consecutiva sin repetidos (PA-04.2). |
| `id_padre` en `linea_producto` | Preparado para subcategorías (HU-23, Sprint 2). Sin interfaz en el Sprint 1. |
| `usuario` sin relaciones | Mínimo para el login y la API con JWT del Sprint 2. |
| Borrado en cascada empresa → escenario → históricos y líneas | Una copia de escenario es independiente de su original (PA-03.3). |
