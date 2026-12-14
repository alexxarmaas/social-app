import Link from "next/link";
import type {Metadata} from "next";
import {garageVotingEnabled,garageWeeklyResults} from "@/app/lib/garage-voting-store";
import {voteWeekLabel} from "@/app/lib/garage-voting";
import CarCard from "@/components/garage/CarCard";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Votación semanal del Garage",robots:{index:false,follow:true}};
export default async function WeeklyVotingPage(){
 const result=garageVotingEnabled()?await garageWeeklyResults():null;
 return <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 sm:py-16"><p className="trm-kicker">Tramassso / Comunidad</p><h1 className="trm-display mt-4 text-4xl uppercase">Votación semanal.</h1><p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-400">Elige tu proyecto favorito con fotografía. Cada cuenta puede dar un voto por semana de Canarias, cambiarlo o retirarlo. No se puede votar un coche propio. No hay premios, puntos ni descuentos.</p><Link className="trm-action mt-6" href="/garage">Explorar proyectos y votar</Link>
 {!result?.ready?<p role="status" className="trm-surface mt-8 p-6 text-zinc-300">Votaciones aún no disponibles.</p>:<section className="mt-10"><p className="trm-kicker">{voteWeekLabel(result.week)} · Canarias</p><h2 className="trm-display mt-3 text-2xl uppercase">Resultados provisionales.</h2>{result.entries.length?<div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{result.entries.map(({car,votes})=><article key={car.id} className="min-w-0"><p className="mb-3 text-sm font-bold text-orange-300">{votes} {votes===1?"voto":"votos"}</p><CarCard car={car}/></article>)}</div>:<p className="trm-surface mt-6 p-6 text-zinc-400">Todavía no hay votos registrados. Los resultados aparecerán cuando participe la comunidad.</p>}<p className="mt-5 text-xs leading-6 text-zinc-500">Hasta doce proyectos con más votos; empates con el mismo recuento no implican un ganador. El proyecto rotativo de portada es independiente.</p></section>}
 </main>;
}
