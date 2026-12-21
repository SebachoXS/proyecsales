"use client";

import { useActionState, useEffect, useState } from "react";
import type { EstadoTabla } from "@/lib/tablas";
import { formatearPorcentaje } from "@/lib/formato";
import { D } from "@/lib/calculo/decimal";
import type { FilaLineaGuardada } from "./actions";

type FilaEditable = { clave: string; id?: number; nombre: string; participacion: string; precio: string };

type Props = {
  accion: (estado: EstadoTabla<FilaLineaGuardada>, formData: FormData) => Promise<EstadoTabla<FilaLineaGuardada>>;
  filasIniciales: FilaLineaGuardada[];
  moneda: string;
};

let contador = 0;
const nuevaClave = () => `nueva-${++contador}`;

function aEditables(filas: FilaLineaGuardada[]): FilaEditable[] {
  return filas.map((f) => ({
    clave: `id-${f.id}`,
    id: f.id,
    nombre: f.nombre,
    participacion: f.participacion.replace(".", ","),
    precio: f.precio.replace(".", ","),
  }));
}

/** Suma en vivo para la interfaz; si algún valor no es numérico devuelve null. */
function sumaEnVivo(filas: FilaEditable[]): InstanceType<typeof D> | null {
  try {
    return filas.reduce((s, f) => s.plus(new D(f.participacion.trim().replace(",", ".") || "0")), new D(0));
  } catch {
    return null;
  }
}

/** TI-06.1 / TI-06.2 – Tabla editable de líneas con participación y precio. */
export function TablaLineas({ accion, filasIniciales, moneda }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, { ok: false });
  const [filas, setFilas] = useState<FilaEditable[]>(() => aEditables(filasIniciales));
  const [cambios, setCambios] = useState(false);

  useEffect(() => {
    if (estado.ok && estado.filas) {
      setFilas(aEditables(estado.filas));
      setCambios(false);
    }
  }, [estado.version]); // eslint-disable-line react-hooks/exhaustive-deps

  const actualizar = (clave: string, campo: "nombre" | "participacion" | "precio", valor: string) => {
    setFilas((fs) => fs.map((f) => (f.clave === clave ? { ...f, [campo]: valor } : f)));
    setCambios(true);
  };
  const agregar = () => {
    setFilas((fs) => [...fs, { clave: nuevaClave(), nombre: "", participacion: "", precio: "" }]);
    setCambios(true);
  };
  const eliminar = (clave: string) => {
    setFilas((fs) => fs.filter((f) => f.clave !== clave));
    setCambios(true);
  };

  const suma = sumaEnVivo(filas);
  const completa = suma !== null && filas.length > 0 && suma.eq(100);
  const erroresFilas = estado.ok ? {} : (estado.erroresFilas ?? {});
  const payload = JSON.stringify(
    filas.map((f) => ({
      ...(f.id ? { id: f.id } : {}),
      nombre: f.nombre,
      participacion: f.participacion,
      precio: f.precio,
    })),
  );

  return (
    <form action={enviar} onSubmit={() => setCambios(false)}>
      <input type="hidden" name="filas" value={payload} />

      {estado.mensaje && !cambios ? (
        <div className={`mensaje ${estado.ok ? "mensaje-exito" : "mensaje-error"}`} role={estado.ok ? "status" : "alert"}>
          {estado.mensaje}
        </div>
      ) : null}
      {!estado.ok && estado.errores?.length ? (
        <div className="mensaje mensaje-error" role="alert">
          <ul>
            {estado.errores.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <table>
        <thead>
          <tr>
            <th>Línea de producto (categoría)</th>
            <th className="num" style={{ width: "10rem" }}>
              Participación (%)
            </th>
            <th className="num" style={{ width: "10rem" }}>
              Precio ({moneda})
            </th>
            <th style={{ width: "6rem" }}></th>
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 ? (
            <tr>
              <td colSpan={4} className="vacio">
                Sin líneas. Usa «Agregar línea».
              </td>
            </tr>
          ) : null}
          {filas.map((f, i) => {
            const err = erroresFilas[i] ?? {};
            return (
              <tr key={f.clave}>
                <td>
                  <input
                    aria-label={`Nombre de la línea ${i + 1}`}
                    value={f.nombre}
                    placeholder="Damas, Caballeros…"
                    maxLength={80}
                    onChange={(e) => actualizar(f.clave, "nombre", e.target.value)}
                  />
                  {err.nombre ? <span className="error-campo">{err.nombre}</span> : null}
                </td>
                <td>
                  <input
                    aria-label={`Participación de la línea ${i + 1}`}
                    className="num"
                    inputMode="decimal"
                    value={f.participacion}
                    placeholder="0,00"
                    onChange={(e) => actualizar(f.clave, "participacion", e.target.value)}
                  />
                  {err.participacion ? <span className="error-campo">{err.participacion}</span> : null}
                </td>
                <td>
                  <input
                    aria-label={`Precio de la línea ${i + 1}`}
                    className="num"
                    inputMode="decimal"
                    value={f.precio}
                    placeholder="0,00"
                    onChange={(e) => actualizar(f.clave, "precio", e.target.value)}
                  />
                  {err.precio ? <span className="error-campo">{err.precio}</span> : null}
                </td>
                <td>
                  <button type="button" className="boton boton-peligro" onClick={() => eliminar(f.clave)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td>Total participación</td>
            <td className="num">{suma === null ? "—" : formatearPorcentaje(suma)}</td>
            <td colSpan={2}></td>
          </tr>
        </tfoot>
      </table>

      {completa ? (
        <div className="mensaje mensaje-exito">La participación suma 100 %.</div>
      ) : (
        <div className="mensaje mensaje-aviso">
          {filas.length === 0
            ? "Registra al menos una línea: sin líneas no se puede calcular."
            : `La participación debe sumar exactamente 100 % para calcular${suma === null ? "" : ` (ahora suma ${formatearPorcentaje(suma)})`}.`}
        </div>
      )}

      <div className="acciones">
        <button type="button" className="boton boton-secundario" onClick={agregar}>
          Agregar línea
        </button>
        <button type="submit" className="boton" disabled={pendiente}>
          {pendiente ? "Guardando…" : "Guardar tabla"}
        </button>
        {cambios ? <span className="ayuda">Hay cambios sin guardar.</span> : null}
      </div>
    </form>
  );
}
