import type { EstadoFormulario } from "@/lib/formularios";

/** Muestra el mensaje general de una Server Action (éxito o error). */
export function MensajeEstado({ estado }: { estado: EstadoFormulario }) {
  const errorGeneral = estado.errores?._;
  if (!estado.mensaje && !errorGeneral?.length) return null;
  return (
    <div className={`mensaje ${estado.ok ? "mensaje-exito" : "mensaje-error"}`} role={estado.ok ? "status" : "alert"}>
      {estado.mensaje}
      {errorGeneral?.length ? (
        <ul>
          {errorGeneral.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Muestra los errores de un campo. */
export function ErrorCampo({ errores }: { errores?: string[] }) {
  if (!errores?.length) return null;
  return (
    <span className="error-campo" role="alert">
      {errores.join(" ")}
    </span>
  );
}
