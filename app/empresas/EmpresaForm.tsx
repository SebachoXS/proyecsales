"use client";

import { useActionState } from "react";
import { estadoInicial, type EstadoFormulario } from "@/lib/formularios";
import { ErrorCampo, MensajeEstado } from "@/app/componentes/Mensajes";

type Props = {
  accion: (estado: EstadoFormulario, formData: FormData) => Promise<EstadoFormulario>;
  inicial?: { nombre: string; unidadMedida: string; moneda: string };
  textoBoton: string;
};

export function EmpresaForm({ accion, inicial, textoBoton }: Props) {
  const [estado, enviar, pendiente] = useActionState(accion, estadoInicial);
  const v = estado.valores ?? inicial ?? { nombre: "", unidadMedida: "", moneda: "USD" };

  return (
    <form action={enviar} className="formulario" noValidate>
      <MensajeEstado estado={estado} />

      <div className="campo">
        <label htmlFor="nombre">Nombre de la empresa *</label>
        <input id="nombre" name="nombre" defaultValue={v.nombre ?? ""} maxLength={100} required />
        <ErrorCampo errores={estado.errores?.nombre} />
      </div>

      <div className="campo">
        <label htmlFor="unidadMedida">Unidad de medida *</label>
        <input
          id="unidadMedida"
          name="unidadMedida"
          defaultValue={v.unidadMedida ?? ""}
          placeholder="pares, unidades, kg…"
          maxLength={30}
          required
        />
        <span className="ayuda">Aparece en los resultados y en la proyección.</span>
        <ErrorCampo errores={estado.errores?.unidadMedida} />
      </div>

      <div className="campo">
        <label htmlFor="moneda">Moneda</label>
        <select id="moneda" name="moneda" defaultValue={v.moneda || "USD"}>
          <option value="USD">USD – Dólar estadounidense</option>
        </select>
        <span className="ayuda">En esta versión solo se admite USD.</span>
        <ErrorCampo errores={estado.errores?.moneda} />
      </div>

      <div className="acciones">
        <button type="submit" className="boton" disabled={pendiente}>
          {pendiente ? "Guardando…" : textoBoton}
        </button>
      </div>
    </form>
  );
}
