import Link from "next/link";
import { notFound } from "next/navigation";
import { storefronts } from "@/app/lib/storefront";
import { buildPremiumMetadata, metadataBase } from "@/app/lib/seo";
import { serializeJsonLd } from "@/app/lib/json-ld";
import { Grid, Photo } from "@/components/business/Showcase";
import Contact from "@/components/business/Contact";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
async function shop({ params }: Props) {
  const { id } = await params;
  return (await storefronts()).find((s) => s.id === id) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const s = await shop(props);
  return buildPremiumMetadata({
    title: s.name + " en " + s.island,
    description:
      s.description?.slice(0, 155) ||
      "Catálogo y contacto de " + s.name + " en " + s.island,
    path: "/tiendas/" + s.id,
    image: s.banner || s.logo,
  });
}
export default async function Page(props: Props) {
  const s = await shop(props);
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: s.name,
            url: new URL("/tiendas/" + s.id, metadataBase).href,
            logo: s.logo || undefined,
            areaServed: s.island,
            description: s.description || undefined,
            telephone: s.phone || undefined,
            sameAs: [s.website, s.instagram].filter(Boolean),
          }),
        }}
      />
      <Link href="/catalogo" className="text-sm text-orange-400">
        ← Catálogo
      </Link>
      <section className="trm-surface mt-6 grid items-center gap-6 p-6 md:grid-cols-[1fr_2fr]">
        <Photo src={s.banner || s.logo} alt={s.name} />
        <div>
          <p className="trm-kicker">{s.island}</p>
          <h1 className="catalog-title my-3">{s.name}</h1>
          <p className="whitespace-pre-line leading-7 text-zinc-300">
            {s.description}
          </p>
          <p className="my-4 whitespace-pre-line text-sm text-zinc-400">
            {[s.location, s.openingHours].filter(Boolean).join(" · ")}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Contact storeId={s.id} phone={s.phone} title={s.name} />
            {[s.website, s.instagram].map((v, i) =>
              v?.startsWith("https://") ? (
                <a
                  key={i}
                  href={v}
                  rel="noopener noreferrer nofollow"
                  target="_blank"
                  className="underline"
                >
                  {i ? "Instagram" : "Web"} ↗
                </a>
              ) : null,
            )}
          </div>
        </div>
      </section>
      <h2 className="trm-kicker mt-9">
        Productos y servicios · {s.products.length}
      </h2>
      {s.products.length ? (
        <Grid items={s.products.map((item) => ({ item, store: s }))} />
      ) : (
        <p className="mt-4">Este negocio todavía no ha publicado fichas.</p>
      )}
    </main>
  );
}
