"use client";
import { useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  reportReasons,
  marketCategories,
  marketConditions,
  marketIslands,
} from "@/app/lib/marketplace";
const field =
  "mt-2 w-full min-w-0 rounded-xl border border-white/15 bg-black/50 px-3 py-3 text-base text-white";
async function send(data: object) {
  const r = await fetch("/api/marketplace", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "No se pudo guardar.");
  return result;
}
export function MarketButton({
  id,
  action,
  label,
}: {
  id: string;
  action: "dismiss" | "approve" | "hide" | "close" | "withdraw";
  label: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div>
      <button
        className="trm-action-secondary"
        disabled={busy}
        type="button"
        onClick={async () => {
          if (
            action !== "approve" &&
            !window.confirm("¿Confirmas esta acción?")
          )
            return;
          setBusy(true);
          setError("");
          try {
            await send({ action, id });
            router.refresh();
          } catch (e) {
            setError(e instanceof Error ? e.message : "Error");
          } finally {
            setBusy(false);
          }
        }}
      >
        {label}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
export function MarketMessage({
  id,
  action,
}: {
  id: string;
  action: "inquire" | "reply";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const message = String(new FormData(e.currentTarget).get("message") || "");
    setBusy(true);
    setError("");
    try {
      await send({ id, action, message });
      setDone(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }
  return done ? (
    <p role="status" className="text-sm text-orange-300">
      Consulta guardada. Puedes verla en Mis anuncios y consultas.
    </p>
  ) : (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <label className="block text-sm">
        {action === "inquire"
          ? "Consulta privada al vendedor"
          : "Respuesta privada"}
        <textarea
          className={field}
          name="message"
          minLength={5}
          maxLength={800}
          rows={3}
          required
        />
      </label>
      <button className="trm-action" disabled={busy}>
        {action === "inquire" ? "Enviar consulta" : "Responder"}
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      ) : null}
    </form>
  );
}
export function MarketCreate({ photosEnabled }: { photosEnabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [imageUrl, setImageUrl] = useState(""),
    [error, setError] = useState("");
  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type,
      ) ||
      file.size > 10 * 1024 * 1024
    ) {
      setError("Selecciona una imagen de hasta 10 MB.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const r = await fetch("/api/marketplace/upload", { method: "POST" });
      const s = await r.json();
      if (!r.ok) throw Error(s.error);
      const data = new FormData();
      data.append("file", file);
      data.append("api_key", s.apiKey);
      data.append("signature", s.signature);
      for (const [k, v] of Object.entries(s.params)) data.append(k, String(v));
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/" + s.cloudName + "/image/upload",
        { method: "POST", body: data },
      );
      const result = await res.json();
      if (!res.ok || !result.secure_url)
        throw Error("No se pudo subir la foto.");
      setImageUrl(result.secure_url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setUploading(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await send({
        action: "create",
        listing: {
          title: d.get("title"),
          description: d.get("description"),
          price: Number(d.get("price")),
          category: d.get("category"),
          condition: d.get("condition"),
          location: d.get("location"),
          imageUrl,
          consent: d.get("consent") === "on",
        },
      });
      router.push("/mercadillo/mis-anuncios");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="trm-surface mt-6 space-y-4 p-5 sm:p-8">
      <label className="block text-sm">
        Título
        <input
          className={field}
          name="title"
          minLength={5}
          maxLength={90}
          required
        />
      </label>
      <label className="block text-sm">
        Descripción
        <textarea
          className={field}
          name="description"
          rows={5}
          minLength={20}
          maxLength={1800}
          required
          placeholder="Estado, compatibilidad, referencias y defectos. No incluyas datos personales."
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          Precio (€)
          <input
            className={field}
            type="number"
            name="price"
            min="0.01"
            max="20000"
            step="0.01"
            required
          />
        </label>
        <label className="block text-sm">
          Categoría
          <select className={field} name="category">
            {Object.entries(marketCategories).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Estado
          <select className={field} name="condition">
            {Object.entries(marketConditions).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Isla
          <select className={field} name="location">
            {marketIslands.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
      </div>
      {photosEnabled ? (
        <label className="block text-sm">
          Fotografía opcional
          <input
            className={field}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading || busy}
            onChange={upload}
          />
        </label>
      ) : (
        <p className="text-sm text-zinc-400">
          Por ahora los anuncios son de texto. Incluye las medidas y la
          compatibilidad en la descripción.
        </p>
      )}
      {imageUrl ? (
        <p className="text-sm text-orange-300">
          Foto subida.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => setImageUrl("")}
          >
            Retirar
          </button>
        </p>
      ) : null}
      <label className="flex items-start gap-3 text-sm text-zinc-400">
        <input type="checkbox" name="consent" required className="mt-1" />
        Confirmo que soy propietario o estoy autorizado, que el artículo es
        legal y que la descripción es veraz. No publicaré datos privados ni
        enlaces de pago.
      </label>
      <button className="trm-action" disabled={busy || uploading}>
        Enviar a revisión
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function MarketReport({ id }: { id: string }) {
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = new FormData(event.currentTarget).get("reason");
    setBusy(true);
    setError("");
    try {
      await send({ action: "report", id, reason });
      setDone(true);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo enviar la denuncia.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="mt-6 border-t border-white/10 pt-4 text-sm">
      <summary className="cursor-pointer text-orange-400">
        Denunciar anuncio
      </summary>
      {done ? (
        <p role="status" className="mt-3">
          Denuncia registrada. Gracias por avisarnos.
        </p>
      ) : (
        <form className="mt-3 space-y-3" onSubmit={submit}>
          <p className="text-zinc-300">
            El vendedor no verá tu identidad. Solo se registra una denuncia por
            cuenta y anuncio.
          </p>
          <label className="block">
            Motivo
            <select required name="reason" className={field} defaultValue="">
              <option value="" disabled>
                Elige un motivo
              </option>
              {Object.entries(reportReasons).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <button className="trm-action-secondary" disabled={busy}>
            {busy ? "Enviando…" : "Enviar denuncia"}
          </button>
          {error ? (
            <p role="alert" className="text-red-300">
              {error}
            </p>
          ) : null}
        </form>
      )}
    </details>
  );
}
