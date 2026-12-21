"use client";

import { useActionState, useEffect, useState } from "react";
import type { EstadoTabla } from "@/lib/tablas";
import { MIN_PERIODOS } from "@/lib/calculo/constantes";
import type { FilaHistoricoGuardada } from "./actions";

type FilaEditable = { clave: string; id?: number; etiqueta: string; unidades: string };

type Props = {
  accion: (
    estado: EstadoTabla<FilaHistoricoGuardada>,
    formData: FormData,
  ) => Promise<EstadoTabla<FilaHistoricoGuardada>>;
  filasIniciales: FilaHistoricoGuardada[];
  unidadMedida: string;
};

let contador = 0;
const nuevaClave = () => `nueva-${++contador}`;

function aEditables(filas: FilaHistoricoGuardada[]): FilaEditable[] {
  return filas.map((f) => ({ clave: `id-${f.id}`, id: f.id, etiqueta: f.etiqueta, unidades: String(f.unidades) }));
}

/** TI-04.1 – Tabla editable de ventas históricas. X la asigna el sistema (1..n). */
export function TablaHistoricos({ accion, filasIniciales, unidadMedida }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, { ok: false });
  const [filas, setFilas] = useState<FilaEditable[]>(() => aEditables(filasIniciales));
  const [cambios, setCambios] = useState(false);

  // Tras guardar, la tabla toma los ids reales y la numeración final.
  useEffect(() => {
    if (estado.ok && estado.filas) {
      setFilas(aEditables(estado.filas));
      setCambios(false);
    }
  }, [estado.version]); // eslint-disable-line react-hooks/exhaustive-deps

  const actualizar = (clave: string, campo: "etiqueta" | "unidades", valor: string) => {
    setFilas((fs) => fs.map((f) => (f.clave === clave ? { ...f, [campo]: valor } : f)));
    setCambios(true);
  };
  const agregar = () => {
    setFilas((fs) => [...fs, { clave: nuevaClave(), etiqueta: "", unidades: "" }]);
    setCambios(true);
  };
  const eliminar = (clave: string) => {
    setFilas((fs) => fs.filter((f) => f.clave !== clave));
    setCambios(true);
  };

  const erroresFilas = estado.ok ? {} : (estado.erroresFilas ?? {});
  const payload = JSON.stringify(
    filas.map((f) => ({ ...(f.id ? { id: f.id } : {}), etiqueta: f.etiqueta, unidades: f.unidades })),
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
            <th className="num" style={{ width: "4rem" }}>
              X
            </th>
            <th>Período (etiqueta)</th>
            <th className="num" style={{ width: "12rem" }}>
              Unidades vendidas (Y, {unidadMedida})
            </th>
            <th style={{ width: "6rem" }}></th>
          </tr>
        </thead>
        <tbody>
          {filas.length === 0 ? (
            <tr>
              <td colSpan={4} className="vacio">
                Sin períodos. Usa «Agregar período».
              </td>
            </tr>
          ) : null}
          {filas.map((f, i) => {
            const err = erroresFilas[i] ?? {};
            return (
              <tr key={f.clave}>
                <td className="num">{i + 1}</td>
                <td>
                  <input
                    aria-label={`Etiqueta del período ${i + 1}`}
                    value={f.etiqueta}
                    placeholder={`Período ${i + 1}`}
                    maxLength={40}
                    onChange={(e) => actualizar(f.clave, "etiqueta", e.target.value)}
                  />
                  {err.etiqueta ? <span className="error-campo">{err.etiqueta}</span> : null}
                </td>
                <td>
                  <input
                    aria-label={`Unidades del período ${i + 1}`}
                    className="num"
                    inputMode="numeric"
                    value={f.unidades}
                    onChange={(e) => actualizar(f.clave, "unidades", e.target.value)}
                    aria-invalid={Boolean(err.unidades)}
                  />
                  {err.unidades ? <span className="error-campo">{err.unidades}</span> : null}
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
      </table>

      <p className="ayuda">
        {filas.length} período(s) en la tabla. Se necesitan al menos {MIN_PERIODOS} períodos consecutivos para
        calcular. X se asigna automáticamente desde 1.
      </p>
      {filas.length < MIN_PERIODOS ? (
        <div className="mensaje mensaje-aviso">
          Faltan {MIN_PERIODOS - filas.length} período(s) para poder calcular la proyección.
        </div>
      ) : null}

      <div className="acciones">
        <button type="button" className="boton boton-secundario" onClick={agregar}>
          Agregar período
        </button>
        <button type="submit" className="boton" disabled={pendiente}>
          {pendiente ? "Guardando…" : "Guardar tabla"}
        </button>
        {cambios ? <span className="ayuda">Hay cambios sin guardar.</span> : null}
      </div>
    </form>
  );
}
