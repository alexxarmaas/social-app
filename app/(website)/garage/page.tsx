import { FounderBadge, FounderProgress, garageFounders } from "@/components/garage/Founders";
import { communityRegistrationReady } from "@/app/lib/community-security";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {safeCarImage} from "@/app/lib/community";
import {Ballot,QuickVote,Countdown} from "@/components/garage/Voting";
import {voteDeadline} from "@/app/lib/garage-voting";
import {garageVotingEnabled,garageBallot} from "@/app/lib/garage-voting-store";
import {favoritesEnabled} from "@/app/lib/favorite-store";
import type { Metadata } from "next";
import Link from "next/link";
import TramasssoIcon from "@/components/ui/TramasssoIcon";
import CarCard from "@/components/garage/CarCard";
import SponsorSpotlight from "@/components/ads/SponsorSpotlight";
import { paginatedPublicCars } from "@/app/lib/community-data";
import { parseGarageFilters,garageUrl } from "@/app/lib/garage-discovery";
import { buildPremiumMetadata } from "@/app/lib/seo";

export const dynamic = "force-dynamic";
const garageMetadata = buildPremiumMetadata({
  title: "Garage de coches y proyectos en Canarias",
  description: "Explora coches, modificaciones y proyectos reales de la comunidad Tramassso. Comparte tu coche y descubre otros aficionados al motor.",
  path: "/garage",
});

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({searchParams}:Props):Promise<Metadata>{const filters=parseGarageFilters(await searchParams);return garageUrl(filters)==="/garage"?garageMetadata:{...garageMetadata,robots:{index:false,follow:true}};}
export default async function GaragePage({searchParams}:Props) {
  const filters=parseGarageFilters(await searchParams);
  const {q,make}=filters;
  const searching=Boolean(q||make||filters.minYear||filters.maxYear);
  const {cars,total,page,pages,error}=await paginatedPublicCars(filters);
  const founders = await garageFounders();
  const viewer=garageVotingEnabled()?(await getServerSession(authOptions))?.user?.id:undefined;
  const ballot=garageVotingEnabled()?await garageBallot(cars.map(c=>c.id),viewer):null;
  return (
    <main className="min-h-screen bg-[#08090a] px-4 pb-20 pt-12 text-white sm:pt-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-7">
          <div className="max-w-3xl">
            <span className="trm-pill"><TramasssoIcon name="garage" frame={false} size="sm" /> Comunidad / Garage</span>
            <h1 className="mt-5 text-balance font-sans text-[clamp(2.6rem,5.6vw,4.6rem)] font-black uppercase leading-[1.04] tracking-[-0.05em]">
              Cada coche tiene una historia.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
              Descubre proyectos reales, fotos y modificaciones de la comunidad. O comparte el tuyo, sin importar la marca.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">{garageVotingEnabled()?<Link className="trm-action-secondary" href="/garage/votaciones"><TramasssoIcon name="star" frame={false} size="sm"/> Votación semanal</Link>:null}{favoritesEnabled()?<Link className="trm-action-secondary" href="/garage/favoritos"><TramasssoIcon name="heart" frame={false} size="sm"/> Mis favoritos</Link>:null}
          <Link href="/garage/new" className="trm-action">
            <TramasssoIcon name="plus" frame={false} size="sm" /> Añadir mi coche
          </Link></div>
        </div>

        {founders && <FounderProgress count={founders.length} />}
        <form action="/garage" method="get"
          className="trm-surface mt-10 grid min-w-0 gap-4 p-5 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_100px_100px_minmax(130px,0.8fr)_auto] xl:items-end">
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Buscar coche
            <input name="q" defaultValue={q} maxLength={60} placeholder="Golf, Prelude, E30..."
              className="mt-2 w-full min-w-0 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-base text-white outline-none focus:border-orange-500" />
          </label>
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Marca
            <input name="make" defaultValue={make} maxLength={50} placeholder="Volkswagen"
              className="mt-2 w-full min-w-0 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-base text-white outline-none focus:border-orange-500" />
          </label>
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Desde
            <input name="from" defaultValue={filters.minYear || ""} type="number" min={1900} max={2030} placeholder="1990"
              className="mt-2 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-3 text-base text-white outline-none focus:border-orange-500" />
          </label>
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Hasta
            <input name="to" defaultValue={filters.maxYear || ""} type="number" min={1900} max={2030} placeholder="2026"
              className="mt-2 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-3 text-base text-white outline-none focus:border-orange-500" />
          </label>
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordenar<select name="sort" defaultValue={filters.sort} className="mt-2 w-full min-w-0 rounded-xl border border-white/15 bg-black/50 px-3 py-3 text-base text-white"><option value="recent">Recientes</option><option value="oldest">Año ascendente</option><option value="power">Mayor potencia</option></select></label>
          <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-1">
            <button type="submit" className="trm-action flex-1 xl:flex-none">
              <TramasssoIcon name="search" size="sm" frame={false} /> Buscar
            </button>
            {searching ? <Link href="/garage" className="trm-action-secondary">Limpiar</Link> : null}
          </div>
        </form>

        <div className="mt-10 flex items-center justify-between gap-4">
          <p className="trm-kicker">{searching ? total + " resultados encontrados" : total + " proyectos de la comunidad"}</p>
          <span className="text-xs text-zinc-500">Coches de la comunidad</span>
        </div>
        {error ? <p role="alert" className="trm-surface mt-6 p-6 text-red-300">No hemos podido cargar el Garage. Inténtalo más tarde.</p> : cars.length ? (
          <div id="votar" className="mt-5 scroll-mt-24">
            {ballot&&<p className="mb-5 text-sm">Coche de la semana · <Countdown deadline={voteDeadline(ballot.week)}/> · Un voto por cuenta, modificable.</p>}
            <Ballot week={ballot?.week??""}>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {cars.map(car=><article key={car.id} className="grid min-w-0 grid-rows-[1fr_auto]">
                  <div><FounderBadge slot={founders?.find(row => row.carId === car.id)?.slot} /><CarCard car={car}/></div>
                  {ballot&&safeCarImage(car.imageUrl)&&<QuickVote id={car.id} count={ballot.counts.get(car.id)??0} mine={viewer===car.ownerId} signedIn={!!viewer} selected={ballot.selected} registrationOpen={communityRegistrationReady()}/>}
                </article>)}
              </div>
            </Ballot>
          </div>
        ) : (
          <div className="trm-surface mt-6 flex flex-col items-center px-6 py-16 text-center">
            <TramasssoIcon name="garage" size="lg" />
            <h2 className="mt-6 font-sans text-2xl font-black uppercase tracking-tight">
              {searching ? "No hay coches con esos filtros." : "Hay sitio para el primer proyecto."}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-zinc-400">
              {searching ? "Prueba con otra marca, modelo o año." : "La comunidad empieza contigo. Publica tu coche y comparte su historia."}
            </p>
            <Link href={searching ? "/garage" : "/garage/new"} className="trm-action mt-7">
              {searching ? "Ver todos los coches" : "Publicar mi coche"}
              <TramasssoIcon name="arrow" size="sm" frame={false} />
            </Link>
          </div>
        )}
        {pages>1&&!error?<nav aria-label="Páginas del Garage" className="mt-8 flex flex-wrap items-center justify-between gap-4"><span className="text-sm text-zinc-400">Página {page} de {pages} · {total} proyectos</span><div className="flex gap-2">{page>1?<Link rel="prev" className="trm-action-secondary" href={garageUrl(filters,page-1)}>Anterior</Link>:null}{page<pages?<Link rel="next" className="trm-action-secondary" href={garageUrl(filters,page+1)}>Siguiente</Link>:null}</div></nav>:null}
        <SponsorSpotlight placement="garage" />
      </div>
    </main>
  );
}
