"use client";

import { useActionState } from "react";
import { estadoInicial, type EstadoFormulario } from "@/lib/formularios";
import { HORIZONTE_MAX, HORIZONTE_MIN, HORIZONTE_POR_DEFECTO, NOMBRE_TIPO_PERIODO, TIPOS_PERIODO } from "@/lib/periodos";
import { ErrorCampo, MensajeEstado } from "@/app/componentes/Mensajes";

type Props = {
  accion: (estado: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  inicial?: { nombre: string; tipoPeriodo: string; horizonte: string };
  /** true si el escenario ya tiene históricos: el tipo de período queda fijo. */
  tipoBloqueado?: boolean;
  textoBoton: string;
};

export function EscenarioForm({ accion, inicial, tipoBloqueado = false, textoBoton }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, estadoInicial);
  const v = estado.valores ?? inicial ?? { nombre: "", tipoPeriodo: "MENSUAL", horizonte: String(HORIZONTE_POR_DEFECTO) };

  return (
    <form action={enviar} className="formulario" noValidate>
      <MensajeEstado estado={estado} />

      <div className="campo">
        <label htmlFor="nombre">Nombre del escenario *</label>
        <input id="nombre" name="nombre" defaultValue={v.nombre ?? ""} placeholder="Presupuesto 2027" maxLength={80} />
        <ErrorCampo errores={estado.errores?.nombre} />
      </div>

      <div className="campo">
        <label htmlFor="tipoPeriodo">Tipo de período *</label>
        <select id="tipoPeriodo" name="tipoPeriodo" defaultValue={v.tipoPeriodo || "MENSUAL"} disabled={tipoBloqueado}>
          {TIPOS_PERIODO.map((t) => (
            <option key={t} value={t}>
              {NOMBRE_TIPO_PERIODO[t]}
            </option>
          ))}
        </select>
        {/* Un select deshabilitado no se envía: se manda el valor actual en un campo oculto. */}
        {tipoBloqueado ? <input type="hidden" name="tipoPeriodo" value={v.tipoPeriodo} /> : null}
        <span className="ayuda">
          {tipoBloqueado
            ? "No se puede cambiar porque el escenario ya tiene ventas históricas."
            : "Un escenario usa un solo tipo de período."}
        </span>
        <ErrorCampo errores={estado.errores?.tipoPeriodo} />
      </div>

      <div className="campo">
        <label htmlFor="horizonte">Horizonte (períodos a proyectar) *</label>
        <input
          id="horizonte"
          name="horizonte"
          type="number"
          min={HORIZONTE_MIN}
          max={HORIZONTE_MAX}
          step={1}
          defaultValue={v.horizonte ?? String(HORIZONTE_POR_DEFECTO)}
        />
        <span className="ayuda">
          De {HORIZONTE_MIN} a {HORIZONTE_MAX}. Por defecto {HORIZONTE_POR_DEFECTO}.
        </span>
        <ErrorCampo errores={estado.errores?.horizonte} />
      </div>

      <div className="acciones">
        <button type="submit" className="boton" disabled={pendiente}>
          {pendiente ? "Guardando…" : textoBoton}
        </button>
      </div>
    </form>
  );
}
