"use client";
import { useState, type FormEvent } from "react";
import { signOut } from "next-auth/react";

export default function DeleteAccount() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      busy ||
      !window.confirm(
        "¿Eliminar definitivamente tu cuenta y los datos indicados?",
      )
    )
      return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const result = await fetch("/api/community/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (result.status !== 204) {
        setError(
          (await result.json()).error || "No se pudo completar la baja.",
        );
        setBusy(false);
        return;
      }
      try {
        await signOut({ redirect: false });
      } finally {
        window.location.replace("/");
      }
    } catch {
      setError("Comprueba tu conexión y el estado de la cuenta.");
      setBusy(false);
    }
  }
  return (
    <details className="mt-10 border-t border-white/15 pt-5 text-sm text-zinc-300">
      <summary className="cursor-pointer font-bold text-red-300">
        Eliminar mi cuenta
      </summary>
      <p className="mt-4 leading-6">
        Se borrarán de forma permanente tu perfil, coches, historial,
        publicaciones y sus comentarios, mensajes, favoritos, votos, anuncios y
        consultas. Se cerrarán todas tus sesiones.
      </p>
      <p className="mt-3 leading-6">
        Si gestionas espacios compartidos o tienes imágenes, inscripciones o
        proyectos de RecceMind,{" "}
        <a
          className="underline"
          href="mailto:partnerships@tramassso.com?subject=Solicitud%20de%20baja"
        >
          solicita la baja al equipo
        </a>{" "}
        para revisar los datos vinculados. Nunca envíes tu contraseña por
        correo.
      </p>
      <form className="mt-5 grid gap-4" onSubmit={submit}>
        <label>
          Contraseña actual
          <input
            className="mt-1 block w-full rounded-lg border border-white/20 bg-black p-3"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            maxLength={128}
          />
        </label>
        <label>
          Escribe ELIMINAR para confirmar
          <input
            className="mt-1 block w-full rounded-lg border border-white/20 bg-black p-3"
            name="confirmation"
            pattern="ELIMINAR"
            autoComplete="off"
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-red-300">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="rounded-lg border border-red-400/50 p-3 font-bold text-red-300 disabled:opacity-50"
        >
          {busy ? "Eliminando…" : "Eliminar definitivamente"}
        </button>
      </form>
    </details>
  );
}
