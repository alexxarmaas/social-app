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
export function Grid({ items }: { items: { store: Shop; item: Item }[] }) {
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
          <p className="mt-auto text-lg font-bold text-orange-400">
            {money(p.cents)}
          </p>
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
