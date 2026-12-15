import Link from "next/link";
import { notFound } from "next/navigation";
import { findProduct } from "@/app/lib/storefront";
import { buildPremiumMetadata, metadataBase } from "@/app/lib/seo";
import { serializeJsonLd } from "@/app/lib/json-ld";
import { money } from "@/app/lib/catalog";
import { availability } from "@/app/lib/business";
import { Photo } from "@/components/business/Showcase";
import Contact from "@/components/business/Contact";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
async function detail({ params }: Props) {
  return (await findProduct((await params).id)) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { store: s, item: p } = await detail(props);
  return buildPremiumMetadata({
    title: p.title + " · " + s.name + " en " + s.island,
    description:
      p.description.slice(0, 155) ||
      p.title + " en " + s.island + " · " + money(p.cents),
    path: "/catalogo/" + p.id,
    image: p.image || s.logo,
  });
}
export default async function Page(props: Props) {
  const { store: s, item: p } = await detail(props);
  const url = new URL("/catalogo/" + p.id, metadataBase).href;
  const structured = {
    "@context": "https://schema.org",
    "@type": p.kind === "service" ? "Service" : "Product",
    name: p.title,
    url,
    image: p.image || undefined,
    description: p.description || undefined,
    brand: p.brand || undefined,
    offers:
      p.cents === null
        ? undefined
        : {
            "@type": "Offer",
            url,
            priceCurrency: "EUR",
            price: (p.cents / 100).toFixed(2),
            availability:
              "https://schema.org/" +
              (p.availability === "out"
                ? "OutOfStock"
                : p.availability === "order"
                  ? "BackOrder"
                  : "InStock"),
            seller: { "@type": "Organization", name: s.name },
          },
  };
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structured) }}
      />
      <Link href="/catalogo" className="text-orange-400">
        ← Catálogo
      </Link>
      <article className="trm-surface mt-6 grid items-center gap-6 p-5 md:grid-cols-2 sm:p-8">
        <Photo src={p.image} alt={p.title} />
        <div>
          <p className="trm-kicker">
            {[
              p.kind === "service" ? "Servicio" : "Producto",
              p.category,
              p.brand,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <h1 className="my-4 uppercase">{p.title}</h1>
          <p className="text-2xl font-bold text-orange-400">{money(p.cents)}</p>
          <p className="mt-2 text-sm">
            {availability[p.availability as keyof typeof availability]}
          </p>
          <p className="my-5 whitespace-pre-line leading-7 text-zinc-300">
            {p.description}
          </p>
          <Link
            className="mb-5 block break-words underline"
            href={"/tiendas/" + s.id}
          >
            {s.name} · {s.island} ↗
          </Link>
          <Contact
            storeId={s.id}
            productId={p.id}
            phone={s.phone}
            title={p.title}
          />
          <p className="mt-4 text-xs text-zinc-400">
            Confirma precio y disponibilidad directamente con la empresa.
          </p>
        </div>
      </article>
    </main>
  );
}
