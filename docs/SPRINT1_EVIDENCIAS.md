# Sprint 1 – Evidencias, verificación y guion de la Sprint Review

**Proyecto:** ProyecSales · **Grupo 2** · **Sprint 1:** 15/12/2026 – 21/12/2026 · **Compromiso:** 25 puntos
**Objetivo:** «El analista configura una empresa con sus datos y obtiene la ecuación de mínimos cuadrados y la proyección de unidades, con resultados iguales a los casos 1 y 2.»

---

## 1. Estado del sprint

| ID | Historia | Pts | Rama | Estado |
|---|---|---|---|---|
| IT-01 | Arquitectura, repositorio y modelo de BD | 3 | `feature/IT-01-arquitectura-bd` | Código listo · PR pendiente |
| HU-02 | Registrar empresa | 3 | `feature/HU-02-registrar-empresa` | Código listo · PR pendiente |
| HU-03 | Escenarios con tipo de período y horizonte | 3 | `feature/HU-03-escenarios` | Código listo · PR pendiente |
| HU-04 | Ventas históricas | 3 | `feature/HU-04-ventas-historicas` | Código listo · PR pendiente |
| HU-06 | Líneas con participación y precio | 5 | `feature/HU-06-lineas-producto` | Código listo · PR pendiente |
| HU-07 | Cálculo de a, b, ecuación e interpretación | 3 | `feature/HU-07-calculo-coeficientes` | Código listo · PR pendiente |
| HU-08 | Proyección de unidades | 5 | `feature/HU-08-proyeccion-unidades` | Código listo · PR pendiente |
| TI-00.1 | Seed, evidencias y preparación de la Review | – | `feature/TI-00-seed-y-evidencias` | Código listo · PR pendiente |

### Tareas de ingeniería

- [x] TI-01.1 Tecnologías, repositorio con ramas y README
- [x] TI-01.2 Modelo de datos y diagrama ER con `id_padre` ([modelo-datos.md](modelo-datos.md))
- [x] TI-01.3 Estructura del proyecto web y conexión a la BD (`lib/prisma.ts`)
- [x] TI-02.1 Registro, edición y listado de empresas
- [x] TI-02.2 Validar duplicados y campos obligatorios
- [x] TI-03.1 Escenarios con tipo de período y horizonte (incluye duplicar)
- [x] TI-04.1 Tabla editable de ventas históricas
- [x] TI-04.2 Validar períodos consecutivos, mínimo 5 y unidades ≥ 0
- [x] TI-06.1 Registro de líneas con participación y precio
- [x] TI-06.2 Validar que la participación sume 100 %
- [x] TI-07.1 Servicio de sumatorias y coeficientes (`lib/calculo`)
- [x] TI-07.2 Pruebas unitarias con los casos 1 y 2 (`tests/`)
- [x] TI-07.3 Pantalla de resultados con ecuación e interpretación
- [x] TI-08.1 Proyección con redondeo HALF_UP
- [x] TI-08.2 Tabla de proyección
- [ ] TI-00.1 Actualizar Trello y el documento del proyecto, y preparar la Review (este archivo es la base)

---

## 2. Supuestos tomados (para validar con el PO)

| # | Supuesto | Dónde |
|---|---|---|
| S1 | El nombre de empresa se compara sin mayúsculas, sin espacios al inicio/fin y con los espacios internos repetidos reducidos a uno. Aplica también al editar. | `lib/texto.ts` |
| S2 | Cada escenario tiene un **nombre** obligatorio, único dentro de su empresa. | HU-03 |
| S3 | El tipo de período no se puede cambiar si el escenario ya tiene históricos. | HU-03 |
| S4 | La copia de un escenario se llama «<nombre> (copia)»; si ya existe, «(copia 2)», «(copia 3)»… | HU-03 |
| S5 | En el Sprint 1 los «supuestos» que se copian son los datos del escenario (tipo de período y horizonte). | HU-03 |
| S6 | Cada período tiene una etiqueta de texto libre opcional; si está vacía se muestra «Período X». | HU-04 |
| S7 | Unidades: enteros ≥ 0 (se acepta 0). | HU-04 |
| S8 | Participación > 0 y ≤ 100 por línea, hasta 2 decimales; la suma se compara con 100 de forma exacta. | HU-06 |
| S9 | Un escenario sin líneas bloquea el cálculo (CP-11). | HU-06/07 |
| S10 | a y b se muestran con hasta 4 decimales sin ceros sobrantes: «80» y «760» en el caso 1, «14,3429» y «195,4667» en el caso 2. | HU-07 |
| S11 | Una proyección negativa se muestra marcada como «No válida» y se excluye del total. | HU-08 |
| S12 | Horizonte lejano: advertencia de mayor incertidumbre si h > 6. | HU-08 |
| S13 | El cálculo se ejecuta al abrir la pestaña «Calcular y ver resultados»; los resultados no se guardan en la BD. | HU-07/08 |

> **Corrección al enunciado del caso 2:** la suma **sin redondear** de las 4 proyecciones es **1 269,52**, no 1 270,52 (4a + 34b = 781,87 + 487,66). El total oficial (suma de unidades redondeadas) sí es **1 270**. La prueba `tests/proyeccion.test.ts` lo verifica.

---

## 3. Verificación de criterios de aceptación

Pruebas automáticas: `npm test` (68 pruebas, sin base de datos). Pruebas manuales: `npm run db:seed` y luego `npm run dev`.

| Criterio | Cómo comprobarlo en la app | Prueba automática |
|---|---|---|
| PA-02.1 | Empresas → registrar «Comercial Demo» (unidad «cajas») → aparece en la lista → Editar → cambiar la unidad → se ve el cambio. | – |
| PA-02.2 | Registrar « calzados andinos » → mensaje «Ya existe una empresa con el nombre «Calzados Andinos»…». | `normalizar.test.ts` |
| PA-02.3 | La unidad («pares») aparece en la cabecera del escenario, la tabla de históricos, las sumatorias, la interpretación y la proyección. | `motor.test.ts` (interpretación) |
| PA-03.1 | Crear escenario mensual sin tocar el horizonte → queda 3; con horizonte 13 → «El horizonte debe ser un número entero entre 1 y 12.» | `escenario.test.ts` |
| PA-03.2 | Crear un segundo escenario en la misma empresa → la lista muestra ambos. | – |
| PA-03.3 | Duplicar «Caso 1 – Mensual» → abrir la copia → cambiar una venta → el original no cambia. | `escenario.test.ts` (reasignación de `parentId`) |
| PA-04.1 | Pestaña Ventas históricas → agregar, editar y eliminar filas → Guardar tabla. | – |
| PA-04.2 | Eliminar el período 2 → los siguientes pasan a X = 2, 3, 4… | `historico.test.ts` |
| PA-04.3 | Dejar unidades vacías o escribir -5 → la fila muestra el mensaje y no se guarda nada. | `historico.test.ts` |
| PA-06.1 | Pestaña Líneas → registrar 3 o 4 líneas → Guardar tabla. | `lineas.test.ts` |
| PA-06.2 / CP-11 | Cambiar Niños a 15 % → Resultados muestra «La participación de las líneas suma 95 % y debe sumar exactamente 100 %.» | `motor.test.ts` |
| PA-06.3 | Precio 0 → «El precio debe ser mayor que 0.»; precio 12,555 → rechazado por tener más de 2 decimales. | `lineas.test.ts` |
| PA-07.1 | Caso 1 → ΣX = 15, ΣY = 5 000, ΣX² = 55, ΣXY = 15 800. | `motor.test.ts` |
| PA-07.2 | Caso 1 → b = 80, a = 760, «Y = 760 + 80X», «Cada período se venden en promedio 80 pares más.» | `motor.test.ts` |
| PA-07.3 | Caso 2 → b = 14,3429, a = 195,4667. | `motor.test.ts` |
| PA-07.4 / CP-12 | Eliminar históricos hasta dejar 4 → «Se necesitan al menos 5 períodos históricos para calcular; el escenario tiene 4.» | `motor.test.ts` |
| PA-08.1 | Caso 1 → 1 240 / 1 320 / 1 400, total 3 960 pares. | `proyeccion.test.ts` |
| PA-08.2 | Caso 2 → 296 / 310 / 325 / 339, total 1 270 unidades. | `proyeccion.test.ts` |
| PA-08.3 | – (se demuestra con las pruebas) | `proyeccion.test.ts` (2,5 → 3; 1 239,5 → 1 240; −2,5 → −3) |
| Negativas | Escenario con 100, 80, 60, 40, 20 y h = 3 → 0 / −20 / −40; −20 y −40 en rojo, total 0. | `proyeccion.test.ts` |
| Horizonte lejano | Cambiar el horizonte a 7 → advertencia de mayor incertidumbre. | `proyeccion.test.ts` |

## 4. Definición de Hecho

- [ ] 1. Código en GitHub en la rama de cada historia, integrado a `main` por Pull Request.
- [x] 2. Se cumplen todos los criterios de aceptación (tabla anterior).
- [x] 3. Las pruebas unitarias del motor pasan y coinciden con los casos 1 y 2 (`npm test`).
- [x] 4. Datos validados con Zod y errores con mensajes claros en español.
- [x] 5. La aplicación compila (`npm run build`) y se ejecuta sin errores.
- [ ] 6. Tarjetas en «Terminado» en Trello y documento del proyecto actualizado.
- [ ] 7. Incremento demostrado en la Sprint Review.

---

## 5. Pull Requests

Las ramas están **encadenadas**: cada una parte de la anterior. Hay que integrarlas en este orden y cada PR se abre contra `main` **después** de integrar el anterior, así cada PR muestra solo su historia:

1. `feature/IT-01-arquitectura-bd` → `main`
2. `feature/HU-02-registrar-empresa` → `main`
3. `feature/HU-03-escenarios` → `main`
4. `feature/HU-04-ventas-historicas` → `main`
5. `feature/HU-06-lineas-producto` → `main`
6. `feature/HU-07-calculo-coeficientes` → `main`
7. `feature/HU-08-proyeccion-unidades` → `main`
8. `feature/TI-00-seed-y-evidencias` → `main`

En GitHub: **Pull requests → New pull request → base: `main`, compare: la rama**. Título: «HU-XX: <historia>». En la descripción: criterios PA-XX cubiertos y el resultado de `npm test`. Revisar el diff, aprobar y usar **Create a merge commit** (no *squash*, para no romper las ramas encadenadas). Si el equipo puede, que otro integrante haga la revisión.

---

## 6. Guion de la Sprint Review (8 minutos)

Antes de empezar: `npm run db:seed`, `npm run dev` y abrir `http://localhost:3000`. Tener una terminal lista para `npm test`.

| Min | Qué mostrar | Qué hacer y qué debe aparecer |
|---|---|---|
| 0:00 | Objetivo y alcance | Leer el objetivo del sprint. Las 7 historias (25 pts) y la arquitectura: Next.js + PostgreSQL/Prisma; `/api/v1` reservado para el Sprint 2. |
| 1:00 | HU-02 Empresa | Registrar en vivo «Distribuidora Sierra» con unidad «cajas». Luego intentar « CALZADOS andinos » → mensaje de duplicado. |
| 2:00 | HU-03 Escenarios | En Calzados Andinos: mostrar «Caso 1 – Mensual» (horizonte 3). Pulsar **Duplicar** → se crea «Caso 1 – Mensual (copia)». |
| 3:00 | HU-04 Históricos | En la copia: ver 850, 920, 980, 1 080, 1 170 con X = 1..5. Escribir -5 → mensaje. Eliminar una fila → Guardar → X se renumera. Ir a Resultados → **CP-12** bloquea el cálculo. |
| 4:00 | HU-06 Líneas | En la copia: cambiar Niños a 15 % → aviso de suma 95 % → Resultados muestra **CP-11** (junto con CP-12). |
| 5:00 | HU-07 Caso 1 | Abrir el escenario original → Resultados: ΣX = 15, ΣY = 5 000, ΣX² = 55, ΣXY = 15 800; **Y = 760 + 80X**; «80 pares más». |
| 6:00 | HU-08 Caso 1 y 2 | Proyección **1 240 / 1 320 / 1 400 = 3 960 pares**. Abrir «Empresa Ficticia» → b = 14,3429, a = 195,4667, **296 / 310 / 325 / 339 = 1 270**. Cambiar el horizonte a 7 → advertencia. |
| 7:00 | Pruebas | Ejecutar `npm test` → 68 pruebas en verde (casos 1 y 2, CP-11, CP-12, HALF_UP). |
| 7:30 | Cierre | Supuestos para validar con el PO (sección 2) y siguientes pasos (Sprint 2: login, API, distribución por línea, ventas brutas). |

Preguntas para el PO: validar los supuestos S2, S10, S11 y S12, y el umbral de horizonte lejano.

---

## 7. Evidencias para el documento y Trello

**Capturas que hay que tomar:**

1. `npm test` con las 68 pruebas en verde.
2. `npm run build` terminado sin errores.
3. Resultados del caso 1 (ecuación, sumatorias y proyección con total 3 960 pares).
4. Resultados del caso 2 (b, a y proyección con total 1 270).
5. CP-11 y CP-12 bloqueando el cálculo.
6. Mensaje de empresa duplicada.
7. Lista de Pull Requests integrados en GitHub, con el historial de `main`.
8. Tablero de Trello con las tarjetas en «Terminado».
9. Diagrama entidad-relación ([modelo-datos.md](modelo-datos.md)).

**Trello:** mover cada tarjeta a «Terminado» **solo cuando su PR esté integrado** (DoD 1). Adjuntar el enlace del PR a cada tarjeta y marcar los ítems de la checklist con las TI.

**Registro honesto del sprint** (no inventar avances diarios):

- **Scrum diario:** del 15/12 al 20/12 no hubo avance en el código; el equipo no alcanzó a trabajar en las historias. El 21/12 Sebastián (Scrum Master) desarrolló el incremento completo con ayuda de un asistente de programación con IA (Claude Code) para llegar a la Review.
- **Burndown:** línea plana en 25 puntos del 15/12 al 20/12 y caída a 0 el 21/12, cuando se integran los PR. Es un patrón de «trabajo al final» y debe mostrarse tal cual.

| Fecha | 15/12 | 16/12 | 17/12 | 18/12 | 19/12 | 20/12 | 21/12 |
|---|---|---|---|---|---|---|---|
| Ideal | 25 | 20,8 | 16,7 | 12,5 | 8,3 | 4,2 | 0 |
| Real | 25 | 25 | 25 | 25 | 25 | 25 | 0* |

\* Solo si todos los PR quedan integrados el 21/12. Si no, registrar los puntos pendientes.

**Cómo presentarlo en la Review:** el objetivo se cumplió y los resultados coinciden con los casos 1 y 2, pero el trabajo no se repartió y se concentró en el último día, en una sola persona. Es un riesgo que el equipo debe corregir.

**Retrospectiva:**

- *¿Qué salió bien?* El objetivo se cumplió; las pruebas automáticas garantizan los casos 1 y 2; las decisiones quedaron documentadas como supuestos.
- *¿Qué salió mal?* No hubo avance diario ni reparto de tareas; todo se hizo el último día; el burndown lo refleja.
- *Acciones de mejora para el Sprint 2:*
  1. Asignar cada historia a un responsable en la Sprint Planning, con fecha intermedia.
  2. Scrum diario breve (15 min) por chat con el formato *ayer / hoy / bloqueos*.
  3. Revisar el burndown a mitad del sprint y redistribuir tareas si va plano.
  4. Cada integrante ejecuta el proyecto en su equipo en los primeros 2 días (README).
  5. Las revisiones de PR las hace un integrante distinto del autor.

---

## 8. Problemas frecuentes

| Problema | Solución |
|---|---|
| `Environment variable not found: DATABASE_URL` | Copiar `.env.example` a `.env` y poner la contraseña real del usuario `postgres`. |
| `P1000 Authentication failed` | Contraseña incorrecta en `DATABASE_URL`. Si tiene caracteres como `@`, `#` o `/`, codificarlos (`@` → `%40`). |
| `P1003 Database proyecsales does not exist` | `createdb -U postgres proyecsales` o crearla en pgAdmin. |
| `P1001 Can't reach database server` | Servicio detenido: `Start-Service postgresql-x64-18` (PowerShell como administrador). |
| Error de tipos en `@prisma/client` tras cambiar el esquema | `npx prisma generate` y reiniciar VS Code o el servidor TypeScript. |
| Aviso «`package.json#prisma` is deprecated» | Normal en Prisma 6; no afecta. **No** actualizar a Prisma 7 durante el proyecto. |
| `npm` sugiere actualizar Prisma o Next | Ignorarlo: las versiones están fijadas (`^6`, `^15`). |
| Una proyección sale ,4999 en vez de ,5 | No usar `Math.round` ni `Number.toFixed`: usar `redondearHalfUp` de `lib/calculo` (decimal.js). |
| `npm run db:seed` no hace nada | Ejecutar antes `npx prisma migrate deploy`. |
| El puerto 3000 está ocupado | `npm run dev -- -p 3001`. |

## 9. Orden de trabajo y tiempos (referencia para el equipo)

| Paso | Tiempo estimado | Imprescindible para la demo |
|---|---|---|
| IT-01 proyecto, esquema y migración | 1 h | Sí |
| HU-02 empresas | 1 h | Sí |
| HU-03 escenarios y duplicado | 1,5 h | Sí (duplicar es lo primero que se recorta) |
| HU-04 históricos | 1,5 h | Sí |
| HU-06 líneas | 1,5 h | Sí (CP-11) |
| Motor y pruebas (HU-07 y HU-08) | 2 h | Sí |
| Pantalla de resultados | 1 h | Sí |
| Seed, evidencias, PR y Trello | 1 h | Sí |
