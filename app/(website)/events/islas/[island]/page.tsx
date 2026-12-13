import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { buildPremiumMetadata } from "@/app/lib/seo";
import { islands,identifyEventIsland } from "@/app/lib/event-islands";
import { listPublicEvents,listPastEvents } from "@/app/lib/tramassso-content";
export const revalidate=60;
type Props={params:Promise<{island:string}>};
export function generateStaticParams(){return islands.map(island=>({island:island.slug}));}
export const dynamicParams=false;
const getEvents=cache(async(slug:string)=>{const [future,past]=await Promise.all([listPublicEvents(),listPastEvents(48)]);return {future:future.events.filter(event=>identifyEventIsland(event.location)===slug),past:past.events.filter(event=>identifyEventIsland(event.location)===slug),error:!!(future.error||past.error)};});
export async function generateMetadata({params}:Props):Promise<Metadata>{const {island:slug}=await params;const island=islands.find(item=>item.slug===slug);if(!island)return {title:"Isla no encontrada",robots:{index:false,follow:true}};const data=await getEvents(slug);return buildPremiumMetadata({title:"Concentraciones y eventos de coches en "+island.name,description:"Consulta las próximas quedadas y el archivo de concentraciones del motor publicadas en "+island.name+" por Tramassso.",path:"/events/islas/"+slug,extra:!data.error&&data.future.length+data.past.length>=2?{}:{robots:{index:false,follow:true}}});}
export default async function IslandEventsPage({params}:Props){const {island:slug}=await params;const island=islands.find(item=>item.slug===slug);if(!island)notFound();const data=await getEvents(slug);
return <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
<nav aria-label="Ruta de navegación" className="mb-7 flex flex-wrap gap-2 text-sm text-zinc-400"><Link href="/">Inicio</Link><span>/</span><Link href="/events">Eventos</Link><span>/</span><span>{island.name}</span></nav>
<p className="trm-kicker">Tramassso / Motor en Canarias</p><h1 className="mt-4 uppercase text-white">Motor en {island.name}.</h1><p className="mt-5 max-w-3xl leading-7 text-zinc-300">Concentraciones, quedadas y eventos publicados en {island.name}. {island.guide}</p>
{data.error?<p role="alert" className="mt-6 text-red-300">No hemos podido cargar todos los eventos.</p>:null}
{[{name:"Próximos eventos",events:data.future,empty:"No hay fechas próximas publicadas para esta isla."},{name:"Archivo de encuentros",events:data.past,empty:"Aún no hay encuentros archivados en esta isla."}].map(section=><section key={section.name} className="mt-10"><h2 className="font-sans text-2xl font-black uppercase">{section.name}</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{section.events.map(event=><Link key={event.id} href={"/events/"+event.id} className="trm-surface flex min-w-0 flex-col gap-3 p-5 hover:border-orange-500/50"><time dateTime={event.date} className="trm-kicker">{new Intl.DateTimeFormat("es-ES",{dateStyle:"long",timeZone:"Atlantic/Canary"}).format(new Date(event.date))}</time><h3 className="trm-card-title text-xl">{event.title}</h3><p className="text-sm text-zinc-400">{event.location}</p><p className="line-clamp-3 text-sm leading-6 text-zinc-300">{event.description}</p><span className="mt-auto text-sm font-bold text-orange-400">Ver encuentro →</span></Link>)}</div>{!section.events.length?<p className="trm-surface mt-3 p-5 text-zinc-400">{section.empty} Consulta los canales oficiales de los organizadores para confirmar nuevas fechas.</p>:null}</section>)}
<section className="mt-12 trm-surface p-6"><h2 className="font-sans text-2xl font-black uppercase">Sigue explorando</h2><div className="mt-4 flex flex-wrap gap-3"><Link className="trm-action-secondary" href="/events">Calendario de Canarias</Link><Link className="trm-action-secondary" href="/galerias">Galerías</Link><Link className="trm-action-secondary" href="/revista/concentraciones-coches-canarias">Guía de concentraciones</Link>{slug==="gran-canaria"?<Link className="trm-action-secondary" href="/revista/preparar-ruta-coche-gran-canaria">Guía de rutas en Gran Canaria</Link>:null}</div></section>
</main>;}
