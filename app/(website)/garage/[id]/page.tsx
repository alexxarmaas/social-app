import { FounderBadge, garageFounders } from "@/components/garage/Founders";
import { communityRegistrationReady } from "@/app/lib/community-security";
import CarStory from "@/components/garage/CarStory";
import WeeklyVote from "@/components/garage/WeeklyVote";
import {garageVotingEnabled,garageVoteStatus} from "@/app/lib/garage-voting-store";
import FavoriteButton from "@/components/garage/FavoriteButton";
import {favoritesEnabled,savedCarStatus} from "@/app/lib/favorite-store";
import {listPublicProjectHistory} from "@/app/lib/project-history-store";
import ProjectHistoryTimeline from "@/components/garage/ProjectHistoryTimeline";
import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { authOptions } from "@/app/lib/auth";
import { safeCarImage } from "@/app/lib/community";
import CarCard from "@/components/garage/CarCard";
import { serializeJsonLd } from "@/app/lib/json-ld";
import { publicCar, publicCarPhotos, relatedPublicCars } from "@/app/lib/community-data";
import { buildPremiumMetadata, metadataBase } from "@/app/lib/seo";
import { CarShareButton } from "@/components/garage/CarShareButton";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const car = await publicCar(id);
  if (!car) return { title: "Coche no encontrado" };
  return buildPremiumMetadata({
    title: car.make + " " + car.model + " (" + car.year + ")",
    description: [car.make+" "+car.model+" de "+car.year,car.horsepower?car.horsepower+" CV":"",car.description?.slice(0,100)||"Proyecto de @"+car.owner.username+" en Tramassso"].filter(Boolean).join(" · ").slice(0,160),
    path: "/garage/" + car.id,
    image: new URL("/garage/" + car.id + "/opengraph-image", metadataBase).toString(),
    type: "article",
  });
}

export default async function CarDetailsPage({ params }: Props) {
  const { id } = await params;
  const [car, session, photos, history] = await Promise.all([publicCar(id), getServerSession(authOptions), publicCarPhotos(id),listPublicProjectHistory(id)]);
  if (!car) notFound();
  const image = safeCarImage(car.imageUrl);
  const founder = (await garageFounders())?.find(row => row.carId === car.id);
  const mine = session?.user?.id === car.ownerId;
  const vote=garageVotingEnabled()&&image?await garageVoteStatus(car.id,session?.user?.id):null;
  const related=await relatedPublicCars(car.id,car.make);
  const favorite=favoritesEnabled()?(session?.user?.id?await savedCarStatus(session.user.id,car.id):{ready:true,saved:false}):null;
  const title=car.make+" "+car.model;
  const url=new URL("/garage/"+car.id,metadataBase).toString();
  const schema={"@context":"https://schema.org","@graph":[{"@type":"Car",name:title,url,brand:{"@type":"Brand",name:car.make},model:car.model,vehicleModelDate:String(car.year),...(image?{image}:{}),...(car.color?{color:car.color}:{}),...(car.description?{description:car.description}:{})},{"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Inicio",item:metadataBase.toString()},{"@type":"ListItem",position:2,name:"Garage",item:new URL("/garage",metadataBase).toString()},{"@type":"ListItem",position:3,name:title,item:url}]}]};
  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}} />
      <article className="mx-auto max-w-6xl">
        <Link href="/garage" className="text-xs font-semibold uppercase tracking-widest text-zinc-500 hover:text-orange-500">← Volver al garage</Link>
        <div className="mt-7 grid overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/40 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="relative min-h-[320px] bg-gradient-to-br from-zinc-800 to-black lg:min-h-[580px]">
            {image ? <Image src={image} alt={car.make + " " + car.model} fill priority sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" /> :
              <div className="flex h-full min-h-[320px] items-center justify-center text-7xl font-black text-white/10">TRM.</div>}
          </div>
          <div className="flex flex-col justify-between gap-7 p-5 sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-500">Tramassso / Garage</p>
              <h1 className="car-detail-title mt-5 uppercase">{car.make} {car.model}</h1>
              <FounderBadge slot={founder?.slot} />
              <p className="mt-4 text-sm text-zinc-400">Proyecto de <Link className="font-bold text-white underline" href={"/members/" + encodeURIComponent(car.owner.username)}>@{car.owner.username}</Link></p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[["Año", String(car.year)], ["Potencia", car.horsepower ? String(car.horsepower) + " CV" : "—"], ["Motor", car.engine || "—"], ["Color", car.color || "—"]].map(([label, value]) =>
                  <div key={label} className="rounded-xl border border-white/10 bg-black/30 p-4"><p className="text-[10px] uppercase tracking-widest text-zinc-500">{label}</p><p className="mt-2 font-semibold text-white">{value}</p></div>)}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <CarStory car={{url,make:car.make,model:car.model,year:car.year,horsepower:car.horsepower,username:car.owner.username,photo:image,voting:Boolean(vote?.ready)}} />
              <CarShareButton title={car.make + " " + car.model} />
              {favorite?.ready?<FavoriteButton key={car.id} carId={car.id} initialSaved={favorite.saved} signedIn={Boolean(session?.user?.id)}/>:null}
              {mine ? <Link href={"/garage/" + car.id + "/edit"} className="rounded-xl border border-white/20 px-5 py-3 text-xs font-bold uppercase tracking-widest">Editar mi ficha</Link> : null}
            </div>
          </div>
        </div>
        {vote?.ready?<WeeklyVote key={car.id+vote.week} carId={car.id} week={vote.week} initialCount={vote.count} initialSelected={vote.selected} initialHasVote={vote.hasVote} signedIn={Boolean(session?.user?.id)} eligible={vote.eligible} mine={mine} registrationOpen={communityRegistrationReady()}/>:null}
        {photos.length ? <section className="mt-12">
          <h2 className="trm-display mb-6 text-2xl font-black uppercase tracking-wider text-orange-400">Galeria de detalles</h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {photos.map((photo) => {
              const src = safeCarImage(photo.url);
              return src ? <figure key={photo.id} className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
                <div className="relative aspect-[4/3]"><Image src={src} alt={photo.caption || car.make + " " + car.model} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" /></div>
                {photo.caption ? <figcaption className="p-4 text-sm text-zinc-400">{photo.caption}</figcaption> : null}
              </figure> : null;
            })}
          </div>
        </section> : null}
        {car.description || car.modifications ? <div className="mt-9 grid gap-5 md:grid-cols-2">
          {car.description ? <section className="rounded-3xl border border-white/10 p-6 sm:p-8"><h2 className="trm-display text-xl font-black uppercase">La historia</h2><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-zinc-400">{car.description}</p></section> : null}
          {car.modifications ? <section className="rounded-3xl border border-white/10 p-6 sm:p-8"><h2 className="trm-display text-xl font-black uppercase">Modificaciones</h2><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-zinc-400">{car.modifications}</p></section> : null}
        </div> : null}
        {history.length||mine?<section className="mt-12 border-t border-white/10 pt-8" aria-labelledby="project-history"><p className="trm-kicker">Garage / Evolución</p><h2 id="project-history" className="trm-display mt-3 text-2xl uppercase">Historia del proyecto.</h2>{history.length?<ProjectHistoryTimeline entries={history}/>:<p className="mt-4 text-sm text-zinc-400">Todavía no has publicado entradas de evolución.</p>}{mine?<Link className="trm-action-secondary mt-6" href={"/garage/"+car.id+"/edit#history-editor"}>Gestionar historial</Link>:null}</section>:null}
        {related.length?<section className="mt-12 border-t border-white/10 pt-8"><h2 className="trm-display text-2xl uppercase">Más proyectos {car.make}</h2><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map(item=><CarCard key={item.id} car={item}/>)}</div></section>:null}
        <div className="mt-8 flex flex-wrap gap-3"><Link className="trm-action-secondary" href="/revista/documentar-proyecto-coche-garage">Guía para documentar tu proyecto</Link><Link className="trm-action-secondary" href="/garage/new">Añadir mi coche</Link></div>
      </article>
    </main>
  );
}
