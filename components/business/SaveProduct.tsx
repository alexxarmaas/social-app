"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FiHeart } from "react-icons/fi";

export default function SaveProduct({
  id,
  saved,
}: {
  id: string;
  saved: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  function toggle() {
    start(async () => {
      setError("");
      try {
        const response = await fetch("/api/catalogo/favoritos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: id, saved: !saved }),
        });
        if (response.status === 401) {
          router.push(
            "/login?next=" +
              encodeURIComponent(location.pathname + location.search),
          );
          return;
        }
        if (!response.ok) throw new Error();
        router.refresh();
      } catch {
        setError("No se pudo actualizar. Inténtalo de nuevo.");
      }
    });
  }
  return (
    <div>
      <button
        type="button"
        aria-pressed={saved}
        disabled={pending}
        onClick={toggle}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-orange-400 hover:underline disabled:opacity-60"
      >
        <FiHeart aria-hidden fill={saved ? "currentColor" : "none"} />
        {pending ? "Actualizando…" : saved ? "Guardado" : "Guardar"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
