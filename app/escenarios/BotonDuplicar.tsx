"use client";

import { useFormStatus } from "react-dom";

function Boton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="boton boton-secundario" disabled={pending}>
      {pending ? "Duplicando…" : "Duplicar"}
    </button>
  );
}

/** PA-03.3 – Crea una copia independiente del escenario. */
export function BotonDuplicar({ accion }: { accion: () => Promise<void> }) {
  return (
    <form action={accion}>
      <Boton />
    </form>
  );
}
