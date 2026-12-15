"use client";
import Link from "next/link";
import { publicationStatus } from "@/app/lib/publication";
import { marketIslands } from "@/app/lib/marketplace";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { BusinessProduct, Store } from "@prisma/client";
import { availability, limit } from "@/app/lib/business";
const field =
  "mt-2 block w-full min-w-0 rounded-xl border border-white/15 bg-zinc-950 p-3 text-base text-white";
const card = "trm-surface my-5 p-5 sm:p-7";
const grid = "grid gap-4 text-sm text-zinc-300 sm:grid-cols-2";
function input(
  name: string,
  label: string,
  value: string | null = "",
  max = 100,
  required = false,
  type = "text",
) {
  return (
    <label className="min-w-0">
      {label}
      <input
        className={field}
        name={name}
        defaultValue={value ?? ""}
        maxLength={max}
        required={required}
        type={type}
      />
    </label>
  );
}
function useSave() {
  const router = useRouter(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  async function send(data: object, success?: () => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNote("");
    try {
      const r = await fetch("/api/empresa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await r.json();
      if (!r.ok || !body.ok) throw Error(body.error || "No se pudo guardar.");
      success?.();
      setNote("Cambios guardados.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error de conexión.");
    } finally {
      setBusy(false);
    }
  }
  return {
    send,
    busy,
    message: (
      <div aria-live="polite">
        {error ? (
          <p role="alert" className="my-4 text-red-300">
            {error}
          </p>
        ) : note ? (
          <p className="my-4 text-green-300">{note}</p>
        ) : null}
      </div>
    ),
  };
}
function values(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget));
}
type Shop = {
  id: string;
  partnerId: string | null;
  name: string;
  verified: boolean;
  owner: { username: string };
  _count: { products: number };
  status: ReturnType<typeof publicationStatus>;
};
export function Companies({
  partners,
  stores,
}: {
  partners: { id: string; name: string }[];
  stores: Shop[];
}) {
  const { busy, send, message } = useSave();
  const free = partners.filter(
    (p) => !stores.some((s) => s.partnerId === p.id),
  );
  return (
    <>
      {free.length > 0 && (
        <form
          className={card}
          onSubmit={(e) => {
            const data = values(e),
              form = e.currentTarget;
            if (
              confirm(
                "¿Has comprobado que @" +
                  data.username +
                  " representa a este colaborador? Se activará su panel.",
              )
            )
              send({ ...data, action: "link" }, () => form.reset());
          }}
        >
          <h2 className="text-xl font-bold">Vincular colaborador</h2>
          <p className="my-4 text-sm text-zinc-400">
            Verifica la titularidad antes de dar acceso. Usa el alias y el
            correo de la misma cuenta. Cada cuenta puede gestionar una empresa.
          </p>
          <fieldset disabled={busy} className={grid}>
            <label className="sm:col-span-2">
              Colaborador
              <select
                required
                className={field}
                name="partnerId"
                defaultValue=""
              >
                <option disabled value="">
                  Selecciona un negocio
                </option>
                {free.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            {input("username", "Alias sin @", "", 100, true)}
            {input("email", "Correo de la cuenta", "", 254, true, "email")}
            <button className="trm-action">Vincular y aprobar</button>
          </fieldset>
        </form>
      )}
      {message}
      <h2 className="trm-kicker mt-8">Empresas vinculadas · {stores.length}</h2>
      {stores.map((s) => {
        const partner = partners.find((p) => p.id === s.partnerId);
        return (
          <article
            key={s.id}
            className={
              card + " flex flex-wrap items-center justify-between gap-4"
            }
          >
            <div className="min-w-0 break-words">
              <h3 className="font-bold">{s.name}</h3>
              <p className="mt-2 text-sm text-zinc-400">
                {partner?.name ?? "Colaborador eliminado"} · @{s.owner.username}{" "}
                · {s.status.publicCount} de {s._count.products} en el catálogo
              </p>
              <p className="mt-3 text-sm font-bold text-orange-300">
                {s.status.title}
              </p>
              {s.status.published ? (
                <Link
                  href={"/tiendas/" + s.id}
                  className="mt-2 inline-block text-sm underline"
                >
                  Ver escaparate
                </Link>
              ) : null}
              {(!s.status.published || !s.status.publicCount) && (
                <p className="mt-1 text-sm text-zinc-300">
                  {s.status.selected > 0 && !s.status.published && (
                    <>
                      {s.status.selected}{" "}
                      {s.status.selected === 1
                        ? "ficha preparada"
                        : "fichas preparadas"}
                      .{" "}
                    </>
                  )}
                  {s.status.detail}
                </p>
              )}
            </div>
            <button
              disabled={busy || (!partner && !s.verified)}
              className="trm-action-secondary"
              onClick={() => {
                if (
                  confirm(
                    "¿Cambiar el acceso de " +
                      s.name +
                      "? Se conservará su catálogo.",
                  )
                )
                  send({ action: "access", id: s.id, verified: !s.verified });
              }}
            >
              {s.verified ? "Desactivar" : "Reactivar"}
            </button>
          </article>
        );
      })}
    </>
  );
}
function Photo({
  name,
  label,
  initial,
}: {
  name: string;
  label: string;
  initial?: string | null;
}) {
  const [url, setUrl] = useState(initial ?? ""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div>
      <label>
        {label}
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp,image/avif"
          className={field}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setError("");
            setBusy(true);
            try {
              if (file.size > 4194304) throw Error("Máximo 4 MB.");
              const r = await fetch("/api/empresa/upload", {
                method: "POST",
                body: file,
              });
              const b = await r.json();
              if (!r.ok || !b.url) throw Error(b.error || "Error al subir");
              setUrl(b.url);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Error al subir");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      <input name={name} type="hidden" value={url} />
      {busy && <p role="status">Subiendo…</p>}
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {url && (
        <div className="mt-2 flex items-center gap-3">
          {url.startsWith("https://res.cloudinary.com/") ? (
            <Image
              unoptimized
              src={url}
              alt={label}
              width={90}
              height={70}
              className="h-16 rounded-lg object-cover"
            />
          ) : (
            "Imagen actual"
          )}
          <button
            type="button"
            className="underline"
            onClick={() => setUrl("")}
          >
            Quitar
          </button>
        </div>
      )}
    </div>
  );
}
type Product = BusinessProduct;
const version = (p: Product) => ({
  id: p.id,
  updatedAt: p.updatedAt.toISOString(),
});
export function Catalog({
  store: s,
  publish,
}: {
  store: Store & { products: Product[] };
  publish: boolean;
}) {
  const status = publicationStatus(
    s,
    true,
    s.products.filter((p) => p.visible).length,
  );
  const [makePublic, setMakePublic] = useState(s.published);
  const { busy, message, send } = useSave(),
    [mode, setMode] = useState<"list" | "profile" | "edit">(
      publish ? "profile" : "list",
    ),
    [edit, setEdit] = useState<Product | null>(null),
    [q, setQ] = useState("");
  const items = s.products.filter((p) =>
    [p.title, p.category, p.brand]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  function open(p: Product | null) {
    setEdit(p);
    setMode("edit");
    window.scrollTo(0, 0);
  }
  const descriptionFields = (
    <>
      <label className="sm:col-span-2">
        Descripción
        <textarea
          className={field}
          rows={4}
          maxLength={mode === "profile" ? 1000 : 1500}
          name="description"
          defaultValue={
            mode === "profile" ? (s.description ?? "") : edit?.description
          }
        />
      </label>
      <p className="sm:col-span-2 text-xs text-zinc-400">
        Imágenes de hasta 4 MB. Se alojan en Cloudinary con URL pública. Evita
        información personal.
      </p>
    </>
  );
  const companyFields = (
    <>
      {input("name", "Nombre comercial", s.name, 120, true)}
      {input("location", "Ubicación", s.location, 200)}
      {input("openingHours", "Horario", s.openingHours, 500)}
      {input("website", "Web HTTPS", s.website, 500, false, "url")}
      {input("instagram", "Instagram HTTPS", s.instagram, 500, false, "url")}
      <Photo name="logo" label="Logotipo" initial={s.logo} />
      <Photo name="banner" label="Portada" initial={s.banner} />
      {descriptionFields}
    </>
  );
  const submitLabel = () => {
    if (busy) return "Guardando…";
    if (mode === "edit") return "Guardar ficha";
    if (publish || (makePublic && !s.published)) return "Publicar escaparate";
    if (!makePublic && s.published) return "Guardar y ocultar escaparate";
    return makePublic ? "Guardar cambios" : "Guardar en privado";
  };
  return (
    <>
      {mode === "list" ? (
        <>
          <section
            aria-label="Publicación"
            className="my-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-500/30 bg-orange-500/5 p-5"
          >
            <div className="min-w-0 flex-auto basis-72">
              <h2 className="text-lg font-bold">{status.title}</h2>
              <p className="mt-1 text-sm leading-6 text-zinc-300">
                {!status.published && status.selected > 0 && (
                  <strong className="text-orange-300">
                    {status.selected === 1
                      ? "Hay una ficha preparada que aún no se ve."
                      : "Hay " +
                        status.selected +
                        " fichas preparadas que aún no se ven."}{" "}
                  </strong>
                )}
                {status.detail}
              </p>
            </div>
            {status.published ? (
              <Link className="trm-action" href={"/tiendas/" + s.id}>
                Ver escaparate
              </Link>
            ) : (
              <Link className="trm-action" href="/empresa?publicar=1">
                Completar publicación
              </Link>
            )}
          </section>
          {message}
          <div className="flex flex-wrap gap-3">
            <button
              className="trm-action"
              disabled={s.products.length >= limit || busy}
              onClick={() => open(null)}
            >
              + Añadir producto o servicio
            </button>
            <button
              className="trm-action-secondary"
              disabled={busy}
              onClick={() => {
                setMakePublic(s.published);
                setMode("profile");
              }}
            >
              Editar empresa
            </button>
            <Link className="trm-action-secondary" href="/empresa/estadisticas">
              Estadísticas
            </Link>
          </div>
          <p className="mt-4 text-sm text-zinc-400">
            Plan gratuito · {s.products.length} de {limit} fichas
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <h2 className="trm-kicker">
              Catálogo · {status.publicCount}{" "}
              {status.publicCount === 1 ? "ficha pública" : "fichas públicas"}
            </h2>
            <input
              className={field + " sm:max-w-xs"}
              aria-label="Buscar en el catálogo"
              placeholder="Producto, categoría o marca"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {!items.length && (
            <p className={card}>
              {s.products.length
                ? "Sin coincidencias."
                : "Añade tu primera ficha. Puedes dejar el precio en blanco para recibir consultas."}
            </p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <article
                key={p.id}
                className="trm-surface flex min-w-0 flex-col gap-3 p-5"
              >
                {p.image && (
                  <Image
                    unoptimized
                    src={p.image}
                    alt={p.title}
                    width={400}
                    height={250}
                    className="aspect-video w-full rounded-xl object-cover"
                  />
                )}
                <p className="trm-kicker">
                  {p.kind === "service" ? "Servicio" : "Producto"} ·{" "}
                  {!p.visible
                    ? "Oculto"
                    : status.published
                      ? "Publicado"
                      : "Pendiente de publicación"}
                  {p.featured && " · Destacado"}
                  {p.previousCents != null && " · Oferta"}
                </p>
                <h3 className="text-lg font-bold">{p.title}</h3>
                <p className="text-sm text-zinc-400">
                  {[
                    p.category,
                    p.brand,
                    availability[p.availability as keyof typeof availability],
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="text-orange-400">
                  {p.cents === null
                    ? "Consultar precio"
                    : (p.cents / 100).toLocaleString("es-ES", {
                        style: "currency",
                        currency: "EUR",
                      })}
                </p>
                {p.visible && (
                  <Link
                    className="text-sm font-bold text-orange-300 underline"
                    href={
                      status.published
                        ? "/catalogo/" + p.id
                        : "/empresa?publicar=1"
                    }
                  >
                    {status.published
                      ? "Ver ficha pública"
                      : "Publicar el escaparate"}
                  </Link>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-3 text-sm">
                  <button
                    disabled={busy}
                    className="trm-action-secondary"
                    onClick={() => open(p)}
                  >
                    Editar
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      send({
                        ...version(p),
                        action: "visibility",
                        visible: !p.visible,
                      })
                    }
                  >
                    {status.published
                      ? p.visible
                        ? "Ocultar"
                        : "Mostrar"
                      : p.visible
                        ? "Dejar oculto"
                        : "Preparar para publicar"}
                  </button>
                  <button
                    disabled={busy}
                    className="text-red-300"
                    onClick={() => {
                      if (confirm("¿Eliminar definitivamente " + p.title + "?"))
                        send({ ...version(p), action: "delete" });
                    }}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <form
          className={card}
          onSubmit={(e) => {
            const data = values(e);
            if (e.currentTarget.querySelector('[role="status"]')) return;
            send(
              mode === "profile"
                ? {
                    ...data,
                    published: data.published === "on",
                    action: "profile",
                  }
                : {
                    ...data,
                    action: "save",
                    featured: data.featured === "on",
                    edit: edit ? version(edit) : null,
                  },
              () => {
                setMode("list");
                setQ("");
                window.scrollTo(0, 0);
              },
            );
          }}
        >
          <h2 className="mb-6 text-xl font-bold">
            {mode === "profile"
              ? publish
                ? "Publicar escaparate"
                : "Ficha de empresa"
              : edit
                ? "Editar ficha"
                : "Nueva ficha"}
          </h2>
          <fieldset disabled={busy} className={grid}>
            {mode === "profile" ? (
              <>
                <div className="sm:col-span-2">
                  <p className="leading-6">
                    {status.selected === 0
                      ? "No hay fichas seleccionadas. Al publicar solo se verá la información de la empresa."
                      : status.selected === 1
                        ? "Al publicar, tu ficha seleccionada aparecerá en el catálogo."
                        : "Al publicar, las " +
                          status.selected +
                          " fichas seleccionadas aparecerán en el catálogo."}
                  </p>
                  <p className="mt-1 text-zinc-400">
                    Para publicar necesitas la isla y un WhatsApp de contacto.
                  </p>
                </div>
                {input(
                  "phone",
                  "WhatsApp del negocio con prefijo",
                  s.phone,
                  22,
                  publish || makePublic,
                  "tel",
                )}
                <label>
                  Isla
                  <select
                    name="island"
                    required={publish || makePublic}
                    className={field}
                    defaultValue={s.island}
                  >
                    <option value="">Elige una isla</option>
                    {marketIslands.map((i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </select>
                </label>
                <label className="sm:col-span-2 rounded-xl border border-orange-500/40 p-4">
                  <input
                    type="checkbox"
                    name="published"
                    checked={makePublic}
                    required={publish}
                    onChange={(e) => setMakePublic(e.target.checked)}
                    className="mr-2 size-4 accent-orange-500"
                  />{" "}
                  Publicar mi escaparate, datos comerciales, WhatsApp y fichas
                  seleccionadas en Tramassso y buscadores.
                </label>
                {publish ? (
                  <details className="sm:col-span-2">
                    <summary className="cursor-pointer py-2 font-semibold text-orange-300">
                      Revisar los demás datos del negocio
                    </summary>
                    <div className={grid + " mt-3"}>{companyFields}</div>
                  </details>
                ) : (
                  companyFields
                )}
              </>
            ) : (
              <>
                <label>
                  Tipo
                  <select
                    name="kind"
                    className={field}
                    defaultValue={edit?.kind}
                  >
                    <option value="product">Producto</option>
                    <option value="service">Servicio</option>
                  </select>
                </label>
                {input("title", "Nombre", edit?.title, 100, true)}
                {input("category", "Categoría", edit?.category, 80, true)}
                {input("brand", "Marca opcional", edit?.brand, 80)}
                <label>
                  Precio en euros · vacío para consultar
                  <input
                    className={field}
                    name="price"
                    inputMode="decimal"
                    placeholder="Ej. 19,95"
                    defaultValue={
                      edit?.cents == null ? "" : (edit.cents / 100).toFixed(2)
                    }
                  />
                </label>
                <label>
                  Precio anterior en euros · solo para ofertas
                  <input
                    className={field}
                    name="previousPrice"
                    inputMode="decimal"
                    placeholder="Vacío para quitar la oferta"
                    defaultValue={
                      edit?.previousCents == null
                        ? ""
                        : (edit.previousCents / 100).toFixed(2)
                    }
                  />
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    className="size-5 accent-orange-500"
                    name="featured"
                    defaultChecked={edit?.featured}
                  />
                  Destacar en mi escaparate
                </label>
                <label>
                  Disponibilidad
                  <select
                    className={field}
                    name="availability"
                    defaultValue={edit?.availability}
                  >
                    {Object.entries(availability).map(([v, t]) => (
                      <option key={v} value={v}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <Photo
                  name="image"
                  label="Fotografía opcional"
                  initial={edit?.image}
                />
              </>
            )}
            {mode === "edit" && descriptionFields}
            <div className="sm:col-span-2">{message}</div>
            <button className="trm-action">{submitLabel()}</button>
            {publish ? (
              <Link href="/empresa" className="trm-action-secondary">
                Cancelar
              </Link>
            ) : (
              <button
                type="button"
                className="trm-action-secondary"
                onClick={() => setMode("list")}
              >
                Cancelar
              </button>
            )}
          </fieldset>
        </form>
      )}
    </>
  );
}
