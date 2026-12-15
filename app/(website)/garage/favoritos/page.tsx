import type {Metadata} from "next";
import Link from "next/link";
import {redirect} from "next/navigation";
import {getServerSession} from "next-auth";
import {authOptions} from "@/app/lib/auth";
import {favoritesEnabled,listSavedCars} from "@/app/lib/favorite-store";
import {favoritePage,favoritePageUrl} from "@/app/lib/favorites";
import CarCard from "@/components/garage/CarCard";
import FavoriteButton from "@/components/garage/FavoriteButton";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Mis favoritos",robots:{index:false,follow:false}};
export default async function FavoritesPage({searchParams}:{searchParams:Promise<{page?:string}>}){
 const userId=(await getServerSession(authOptions))?.user?.id;if(!userId)redirect("/login?next=%2Fgarage%2Ffavoritos");
 const enabled=favoritesEnabled();
 const data=enabled?await listSavedCars(userId,favoritePage((await searchParams).page)):null;
 return <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 sm:py-16"><p className="trm-kicker">Mi Tramassso / Garage</p><h1 className="trm-display mt-4 text-4xl uppercase">Mis favoritos.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">Tu colección privada de proyectos. No se publica quién guarda cada coche ni se envían notificaciones al propietario.</p><div className="mt-6 flex flex-wrap gap-3"><Link className="trm-action" href="/garage">Explorar Garage</Link><Link className="trm-action-secondary" href="/catalogo?guardados=1">Productos y servicios guardados</Link><Link className="trm-action-secondary" href="/mi-tramassso">Mi Tramassso</Link></div>
 {!data?.ready?<p role="status" className="trm-surface mt-8 p-6 text-zinc-300">La colección de favoritos todavía no está disponible.</p>:data.cars.length?<><p className="trm-kicker mt-8">{data.total} proyectos guardados</p><div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.cars.map(car=><article key={car.id} className="flex min-w-0 flex-col gap-3"><CarCard car={car}/><FavoriteButton carId={car.id} initialSaved signedIn refresh/></article>)}</div>{data.pages>1?<nav aria-label="Páginas de favoritos" className="mt-8 flex flex-wrap items-center gap-3"><span className="text-sm text-zinc-400">Página {data.page} de {data.pages}</span>{data.page>1?<Link className="trm-action-secondary" href={favoritePageUrl(data.page-1)}>Anterior</Link>:null}{data.page<data.pages?<Link className="trm-action-secondary" href={favoritePageUrl(data.page+1)}>Siguiente</Link>:null}</nav>:null}</>:<div className="trm-surface mt-8 p-8"><h2 className="trm-display text-xl uppercase">Aún no tienes favoritos.</h2><p className="mt-4 text-sm text-zinc-400">Entra en la ficha de un vehículo y guárdalo para volver cuando quieras.</p></div>}
 </main>;
}
