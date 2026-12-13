import Image from "next/image";
import Link from "next/link";
import { buildPremiumMetadata } from "@/app/lib/seo";
import { listPublishedEditorialArticles } from "@/app/lib/editorial-store";
export const metadata = buildPremiumMetadata({ title: "Revista del motor en Canarias", description: "Guías de motor, concentraciones de coches, rutas y proyectos de la comunidad Tramassso en Canarias.", path: "/revista" });
export const revalidate = 60;
export default async function RevistaPage() {
  const editorialArticles = await listPublishedEditorialArticles();
  return <main className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
    <p className="trm-kicker">Tramassso / Cultura del motor</p><h1 className="mt-4 text-white uppercase">Revista del motor</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-300">Guías para disfrutar del motor en Canarias: encuentros, proyectos, rutas y comunidad.</p>
    <div className="mt-10 grid gap-5 md:grid-cols-3">{editorialArticles.map(article => <Link key={article.slug} href={"/revista/" + article.slug} className="trm-surface flex min-w-0 flex-col gap-4 p-6 transition hover:border-orange-500/60">{article.coverUrl?<div className="relative aspect-[16/9] overflow-hidden rounded-xl"><Image src={article.coverUrl} alt={article.coverAlt||article.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover"/></div>:null}<p className="trm-kicker">{article.category}</p><h2 className="trm-card-title text-xl leading-snug">{article.title}</h2><p className="text-sm leading-6 text-zinc-400">{article.description}</p><span className="mt-auto text-sm font-bold text-orange-400">Leer guía →</span></Link>)}</div>
    <div className="mt-10 flex flex-wrap gap-3"><Link className="trm-action-secondary" href="/events">Calendario de eventos</Link><Link className="trm-action-secondary" href="/garage">Garage</Link><Link className="trm-action-secondary" href="/routes">Rutas</Link></div>
  </main>;
}
