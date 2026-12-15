import SponsorImpression from "@/components/partners/SponsorImpression";
import {sponsorMetricsEnabled} from "@/app/lib/sponsor-metrics-config";
import BonoaLink from "@/components/partners/BonoaLink";
import type { Metadata } from "next";
import Link from "next/link";
import TramasssoIcon from "@/components/ui/TramasssoIcon";
import TrackSponsorClick from "@/components/TrackSponsorClick";
import PartnerLogo from "@/components/partners/PartnerLogo";
import { listDirectoryServices } from "@/app/lib/partner-services";
import { DIRECTORY_PAGE_SIZE, directoryCategories, directoryUrl, parseDirectoryFilters, searchDirectory } from "@/app/lib/professional-directory";
import { listPublicPartners } from "@/app/lib/tramassso-content";
import { buildPremiumMetadata } from "@/app/lib/seo";

export const revalidate = 60;

const directoryMetadata: Metadata = buildPremiumMetadata({
  title: "Directorio de profesionales y negocios del motor en Canarias",
  description: "Encuentra talleres, recambios y servicios del motor de los colaboradores de Tramassso. Busca por negocio, categoría o servicio publicado.",
  path: "/partners",
  image: null,
});

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export async function generateMetadata({searchParams}:Props):Promise<Metadata>{const filters=parseDirectoryFilters(await searchParams);return directoryUrl(filters)==="/partners"?directoryMetadata:{...directoryMetadata,robots:{index:false,follow:true}};}
export default async function PartnersPage({searchParams}:Props) {
  const filters=parseDirectoryFilters(await searchParams);
  const {partners,error}=await listPublicPartners();
  const {services,error:serviceError}=await listDirectoryServices(partners.map(p=>p.id));
  const categories=directoryCategories(partners);
  const filtered=searchDirectory(partners,services,filters);
  const pages=Math.max(1,Math.ceil(filtered.length/DIRECTORY_PAGE_SIZE));
  const page=Math.min(filters.page,pages);
  const visible=filtered.slice((page-1)*DIRECTORY_PAGE_SIZE,page*DIRECTORY_PAGE_SIZE);

  return (
    <main className="min-h-screen bg-[#08090a] text-white">
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-5 sm:pt-16 lg:px-8">
        <span className="trm-pill"><TramasssoIcon name="partners" size="sm" frame={false} /> Tramassso / Colaboradores</span>
        <h1 className="mt-5 font-sans text-[clamp(2.7rem,5.8vw,4.8rem)] font-black uppercase leading-[1.04] tracking-[-0.05em]">El motor, cerca de ti.</h1>
        <Link href="/catalogo" className="trm-action-secondary mt-4">Buscar productos y servicios ↗</Link>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
          Explora el directorio de colaboradores de Tramassso. Encuentra negocios y servicios relacionados con el motor, sin salir de la comunidad.
        </p>
        <form action="/partners" method="get" className="trm-surface mt-9 grid gap-4 p-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:items-end">
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">Negocio o servicio<input name="q" maxLength={100} defaultValue={filters.q} placeholder="Recambios, detailing, taller..." className="mt-2 w-full min-w-0 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-base text-white"/></label>
          <label className="min-w-0 text-xs font-bold uppercase tracking-wider text-zinc-400">Categoría<select name="category" defaultValue={filters.category} className="mt-2 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-3 text-base text-white"><option value="">Todas las categorías</option>{categories.map(c=><option key={c.name} value={c.name}>{c.name} ({c.count})</option>)}</select></label>
          <div className="flex flex-wrap gap-2"><button type="submit" className="trm-action">Buscar</button>{filters.q||filters.category?<Link href="/partners" className="trm-action-secondary">Limpiar</Link>:null}</div>
        </form>
        <div className="mt-6 flex flex-wrap gap-2">{categories.map(c=><Link key={c.name} href={directoryUrl({...filters,category:c.name},1)} className="trm-action-secondary">{c.name} · {c.count}</Link>)}</div>
        {serviceError?<p role="status" className="mt-4 text-sm text-amber-300">La búsqueda por servicios no está disponible por completo. Puedes consultar los perfiles de los colaboradores.</p>:null}
        <p className="trm-kicker mt-8">{filtered.length} {filtered.length===1?"colaborador":"colaboradores"}</p>
        {error?<p role="alert" className="trm-surface mt-5 p-6 text-red-300">No hemos podido cargar el directorio. Inténtalo más tarde.</p>:visible.length ? (
          <div className="mt-10 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((partner) => (
              <article key={partner.id} className="trm-surface flex min-w-0 flex-col p-6">
                {sponsorMetricsEnabled()?<SponsorImpression partnerId={partner.id} placement="directory"/>:null}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <TramasssoIcon name="partners" size="md" />
                  {partner.is_featured ? (
                    <span className="trm-pill">
                      <TramasssoIcon name="star" size="sm" frame={false} /> Destacado
                    </span>
                  ) : null}
                </div>
                <p className="trm-kicker mt-6">{partner.category}</p>
                <h2 className="trm-card-title mt-3 text-2xl leading-tight">{partner.name}</h2>
                <PartnerLogo src={partner.logo_url} alt={"Logo de " + partner.name} className="mt-6" />
                <p className="mt-6 line-clamp-4 flex-1 text-sm leading-7 text-zinc-400">
                  {partner.description ?? "Colaborador de la comunidad Tramassso."}
                </p>
                {(services[partner.id]??[]).length?<div className="mt-4 flex flex-wrap gap-2">{services[partner.id].slice(0,4).map(s=><span key={s.id} className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">{s.name}</span>)}{services[partner.id].length>4?<span className="text-xs text-zinc-500">+{services[partner.id].length-4} servicios</span>:null}</div>:null}
                <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                  <Link href={"/partners/" + partner.id} className="trm-action-secondary w-full sm:w-auto">
                    Ver perfil <TramasssoIcon name="arrow" frame={false} size="sm" />
                  </Link>
                  {partner.website_url ? (
                    <TrackSponsorClick sponsorName={partner.name} websiteUrl={partner.website_url} partnerId={partner.id} metricsEnabled={sponsorMetricsEnabled()}
                      className="trm-action-secondary w-full sm:w-auto">
                      Visitar web <TramasssoIcon name="arrow" frame={false} size="sm" />
                    </TrackSponsorClick>
                  ) : null}
                  {partner.instagram_url ? (
                    <TrackSponsorClick sponsorName={partner.name + " · Instagram"} websiteUrl={partner.instagram_url} partnerId={partner.id} metricKind="instagram" metricsEnabled={sponsorMetricsEnabled()}
                      className="trm-action-secondary w-full sm:w-auto">
                      <TramasssoIcon name="instagram" frame={false} size="sm" /> Instagram
                    </TrackSponsorClick>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="trm-surface mt-10 flex flex-col items-center p-10 text-center">
            <TramasssoIcon name="partners" size="lg" />
            <h2 className="mt-5 font-sans text-2xl font-black uppercase">{filters.q||filters.category?"No encontramos coincidencias.":"Colaboradores en selección."}</h2>
            <p className="mt-3 text-sm text-zinc-400">{filters.q||filters.category?"Prueba con otros términos o elimina los filtros.":"Pronto anunciaremos nuevas marcas."}</p>
          </div>
        )}
        {pages>1&&!error?<nav aria-label="Páginas del directorio" className="mt-8 flex items-center justify-between gap-3"><span className="text-sm text-zinc-400">Página {page} de {pages}</span><div className="flex gap-2">{page>1?<Link rel="prev" className="trm-action-secondary" href={directoryUrl(filters,page-1)}>Anterior</Link>:null}{page<pages?<Link rel="next" className="trm-action-secondary" href={directoryUrl(filters,page+1)}>Siguiente</Link>:null}</div></nav>:null}
        <BonoaLink />
        <div className="trm-surface mt-10 flex flex-wrap items-center justify-between gap-5 p-7">
          <div>
            <p className="trm-kicker">¿Tienes un negocio del motor?</p>
            <h2 className="mt-3 font-sans text-2xl font-black uppercase tracking-tight">Pon tu marca en marcha.</h2>
          </div>
          <Link href="/anunciarse" className="trm-action">
            Colaborar con Tramassso <TramasssoIcon name="arrow" frame={false} size="sm" />
          </Link>
        </div>
      </section>
    </main>
  );
}
