import { savedProducts } from "@/app/lib/product-favorites";
import SaveProduct from "@/components/business/SaveProduct";
import Link from "next/link";
import Image from "next/image";
import type { Shop, Item } from "@/app/lib/storefront";
import { money } from "@/app/lib/catalog";
import { availability } from "@/app/lib/business";
import TramasssoIcon from "@/components/ui/TramasssoIcon";
export function Photo({ src, alt }: { src: string | null; alt: string }) {
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-orange-950/50 to-zinc-950">
      {src?.startsWith("https://res.cloudinary.com/") ? (
        <Image
          src={src}
          fill
          unoptimized
          alt={alt}
          className="object-contain"
        />
      ) : (
        <TramasssoIcon name="tools" size="lg" />
      )}
    </div>
  );
}
export async function Grid({
  items,
}: {
  items: { store: Shop; item: Item }[];
}) {
  const { ids } = await savedProducts();
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ item: p, store: s }) => (
        <article
          key={p.id}
          className="trm-surface flex min-w-0 flex-col gap-3 p-4"
        >
          <Link href={"/catalogo/" + p.id} className="group">
            <Photo src={p.image} alt={p.title} />
            <p className="trm-kicker mt-4">
              {p.kind === "service" ? "Servicio" : "Producto"} · {p.category}
            </p>
            <h2 className="trm-card-title mt-2 text-lg group-hover:text-orange-400">
              {p.title}
            </h2>
          </Link>
          <p className="text-sm text-zinc-400">
            {[
              p.brand,
              availability[p.availability as keyof typeof availability],
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
            <Price item={p} />
            <SaveProduct id={p.id} saved={ids.has(p.id)} />
          </div>
          <Link
            className="break-words border-t border-white/10 pt-3 text-sm hover:underline"
            href={"/tiendas/" + s.id}
          >
            {s.name} · {s.island} ↗
          </Link>
        </article>
      ))}
    </div>
  );
}

export function Price({ item }: { item: Item }) {
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <strong className="text-xl text-orange-400">{money(item.cents)}</strong>
      {item.previousCents != null && (
        <>
          <del className="text-sm text-zinc-400">
            {money(item.previousCents)}
          </del>
          <span className="rounded-md bg-orange-500/15 px-2 py-1 text-xs font-bold text-orange-300">
            Oferta
          </span>
        </>
      )}
      {item.featured && (
        <span className="text-xs font-bold text-amber-300">★ Destacado</span>
      )}
    </div>
  );
}
