import CompactPanel from "@/components/ui/CompactPanel";
import { savedProducts } from "@/app/lib/product-favorites";
import { redirect } from "next/navigation";
import { serializeJsonLd } from "@/app/lib/json-ld";
import { metadataBase } from "@/app/lib/seo";
import Link from "next/link";
import { buildPremiumMetadata } from "@/app/lib/seo";
import { storefronts } from "@/app/lib/storefront";
import { matches } from "@/app/lib/catalog";
import { marketIslands } from "@/app/lib/marketplace";
import { Grid } from "@/components/business/Showcase";
export const dynamic = "force-dynamic";
type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function generateMetadata({ searchParams }: Props) {
  return buildPremiumMetadata({
    title: "Productos y servicios del motor en Canarias",
    description:
      "Busca recambios, accesorios y servicios de profesionales por isla, empresa, marca y categoría.",
    path: "/catalogo",
    extra: Object.keys(await searchParams).length
      ? { robots: { index: false, follow: true } }
      : {},
  });
}
export default async function Page({ searchParams }: Props) {
  const params = await searchParams,
    stores = await storefronts();
  const f: Record<string, string> = {};
  for (const key of [
    "q",
    "isla",
    "categoria",
    "marca",
    "empresa",
    "tipo",
    "oferta",
    "destacado",
    "guardados",
  ]) {
    const v = params[key];
    if (typeof v === "string" && v.trim()) f[key] = v.trim().slice(0, 120);
  }
  const items = stores
    .flatMap((store) => store.products.map((item) => ({ store, item })))
    .sort((a, b) => b.item.updatedAt.getTime() - a.item.updatedAt.getTime());
  const onlySaved = f.guardados === "1";
  const { ids, userId } = await savedProducts();
  if (onlySaved && !userId)
    redirect(
      "/login?next=" +
        encodeURIComponent("/catalogo?" + new URLSearchParams(f)),
    );
  const filtered = items.filter(
    ({ item, store }) =>
      (!onlySaved || ids.has(item.id)) && matches(item, store, f),
  );
  const page = Math.min(
    Math.max(1, Math.floor(Number(params.page)) || 1),
    Math.max(1, Math.ceil(filtered.length / 18)),
  );
  const url = (n: number) =>
    "/catalogo?" + new URLSearchParams({ ...f, page: String(n) });
  const count = Object.keys(f).filter((key) => key !== "q").length;
  const field =
    "mt-2 block w-full min-w-0 rounded-xl border border-white/15 bg-zinc-950 p-3 text-base text-white";
  const options = (key: "brand" | "category") =>
    [...new Set(items.map((x) => x.item[key]).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "es"),
    );
  function select(
    key: string,
    label: string,
    values: readonly string[],
    labels?: string[],
  ) {
    return (
      <label>
        {label}
        <select name={key} defaultValue={f[key] ?? ""} className={field}>
          <option value="">Cualquiera</option>
          {values.map((v, i) => (
            <option key={v} value={v}>
              {labels?.[i] ?? v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 text-white">
      <p className="trm-kicker">Tramassso / Profesionales</p>
      <h1 className="my-5 uppercase">Catálogo del motor</h1>
      <p className="mb-6 text-zinc-300">
        Encuentra productos y servicios en Canarias. Consulta al negocio
        directamente por WhatsApp.
      </p>
      {!Object.keys(params).length && items.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd({
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: items.slice(0, 18).map(({ item }, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.title,
                url: new URL("/catalogo/" + item.id, metadataBase).href,
              })),
            }),
          }}
        />
      )}
      {items.length > 0 && (
        <form
          key={JSON.stringify(f)}
          action="/catalogo"
          className="trm-surface grid gap-4 p-5 text-sm text-zinc-300 sm:grid-cols-2 lg:grid-cols-3"
        >
          <label>
            Buscar
            <input
              name="q"
              maxLength={120}
              className={field}
              defaultValue={f.q}
              placeholder="Ej. llantas, cambio de aceite"
            />
          </label>
          <CompactPanel
            label={
              count
                ? "Filtros activos (" + count + ")"
                : "Filtrar productos y servicios"
            }
          >
            <div className="grid gap-3 sm:contents">
              {select("isla", "Isla", marketIslands)}
              {select("categoria", "Categoría", options("category"))}
              {select("marca", "Marca", options("brand"))}
              {select(
                "empresa",
                "Empresa",
                stores.map((s) => s.id),
                stores.map((s) => s.name),
              )}
              {select(
                "tipo",
                "Tipo",
                ["product", "service"],
                ["Productos", "Servicios"],
              )}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-2 lg:col-span-3">
                {[
                  ["oferta", "Ofertas"],
                  ["destacado", "Destacados"],
                  ["guardados", "Mis guardados"],
                ].map(([key, label]) => (
                  <label key={key} className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      name={key}
                      value="1"
                      defaultChecked={f[key] === "1"}
                      className="size-4 accent-orange-500"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </CompactPanel>
          <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
            <button className="trm-action">Buscar</button>
            <Link className="trm-action-secondary" href="/catalogo">
              Limpiar
            </Link>
          </div>
        </form>
      )}
      {filtered.length ? (
        <>
          <p className="trm-kicker mt-8">
            {filtered.length}{" "}
            {filtered.length === 1 ? "resultado" : "resultados"}
          </p>
          <Grid items={filtered.slice((page - 1) * 18, page * 18)} />
          <div className="mt-5 flex gap-3">
            {page > 1 && (
              <Link className="trm-action-secondary" href={url(page - 1)}>
                Anterior
              </Link>
            )}
            {filtered.length > page * 18 && (
              <Link className="trm-action-secondary" href={url(page + 1)}>
                Siguiente
              </Link>
            )}
          </div>
        </>
      ) : (
        <div className="trm-surface my-6 p-6">
          {onlySaved
            ? "No hay fichas guardadas disponibles con estos filtros."
            : items.length
              ? "Sin coincidencias. Prueba con menos filtros."
              : "Todavía no hay productos ni servicios publicados."}
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              className="trm-action"
              href={items.length ? "/catalogo" : "/anunciarse"}
            >
              {items.length
                ? "Ver todo el catálogo"
                : "Quiero publicar mi negocio"}
            </Link>
            <Link className="trm-action-secondary" href="/partners">
              Explorar el directorio
            </Link>
          </div>
        </div>
      )}
      {stores.length > 0 && (
        <section className="mt-10">
          <h2 className="trm-kicker">Escaparates</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {stores.map((s) => (
              <Link
                className="trm-action-secondary"
                key={s.id}
                href={"/tiendas/" + s.id}
              >
                {s.name} ↗
              </Link>
            ))}
          </div>
        </section>
      )}
      <Link
        href="/empresa"
        className="mt-8 inline-block text-orange-400 underline"
      >
        Gestionar mi empresa
      </Link>
    </main>
  );
}
