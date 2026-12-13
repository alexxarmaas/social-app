import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { buildPremiumMetadata } from "@/app/lib/seo";
import { listPastEvents } from "@/app/lib/tramassso-content";
import { publishedAlbums } from "@/app/lib/event-discovery";
import TramasssoIcon from "@/components/ui/TramasssoIcon";

export const revalidate = 60;
const readArchive = cache(async () => { const result = await listPastEvents(48); return { albums: publishedAlbums(result.events), error: result.error }; });
export async function generateMetadata(): Promise<Metadata> {
  const { albums } = await readArchive();
  return buildPremiumMetadata({ title: "Galerías de concentraciones de coches en Canarias", description: "Fotografías publicadas de encuentros, concentraciones y eventos del motor de Tramassso.", path: "/galerias", image: albums[0]?.gallery_urls[0], extra: albums.length ? {} : { robots: { index: false, follow: true } } });
}
export default async function GalleryArchive() {
  const { albums, error } = await readArchive();
  return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
    <p className="trm-kicker">Tramassso / Archivo fotográfico</p>
    <h1 className="mt-4 uppercase text-white">Galerías de eventos.</h1>
    <p className="mt-5 max-w-2xl leading-7 text-zinc-400">Revive las concentraciones de coches y los encuentros del motor con las fotografías publicadas por Tramassso.</p>
    <div className="mt-6 flex flex-wrap gap-3"><Link href="/events" className="trm-action-secondary">Calendario de eventos</Link><Link href="/garage" className="trm-action-secondary">Explorar Garage</Link></div>
    {error ? <p role="alert" className="mt-8 text-red-300">No hemos podido cargar las galerías. Inténtalo más tarde.</p> : null}
    {!error && albums.length === 0 ? <div className="trm-surface mt-9 p-8 text-center"><TramasssoIcon name="camera" size="lg" /><h2 className="mt-4 font-sans text-2xl font-black uppercase">Aún no hay álbumes publicados.</h2><p className="mt-3 text-sm text-zinc-400">Las fotografías aparecerán aquí cuando se publiquen en las fichas de eventos.</p></div> : null}
    <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{albums.map(event=><Link key={event.id} href={"/events/"+event.id+"#event-gallery-title"} className="trm-surface group flex min-w-0 flex-col overflow-hidden hover:border-orange-500/50"><div className="relative aspect-[16/10] bg-zinc-900"><Image src={event.gallery_urls[0]} alt={"Fotografías de "+event.title} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover"/><span className="trm-pill absolute bottom-3 left-3 bg-black/80">{event.gallery_urls.length} fotos</span></div><div className="flex flex-1 flex-col gap-3 p-5"><time dateTime={event.date} className="trm-kicker">{new Intl.DateTimeFormat("es-ES",{dateStyle:"long",timeZone:"Atlantic/Canary"}).format(new Date(event.date))}</time><h2 className="trm-card-title text-xl">{event.title}</h2><p className="text-sm text-zinc-400">{event.location}</p><span className="mt-auto text-sm font-bold text-orange-400">Ver álbum →</span></div></Link>)}</div>
  </main>;
}
