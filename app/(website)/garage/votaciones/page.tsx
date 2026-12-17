import History from "@/components/garage/History";
import {Countdown} from "@/components/garage/Voting";
import {competitionRank,voteDeadline} from "@/app/lib/garage-voting";
import { islands } from "@/app/lib/event-islands";
import { powerBands, rankingFilters } from "@/app/lib/garage-ranking";
import Link from "next/link";
import type { Metadata } from "next";
import {
  garageVotingEnabled,
  garageWeeklyResults,
} from "@/app/lib/garage-voting-store";
import { voteWeekLabel } from "@/app/lib/garage-voting";
import CarCard from "@/components/garage/CarCard";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Votación semanal del Garage",
  robots: { index: false, follow: true },
};
export default async function WeeklyVotingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = rankingFilters(await searchParams);
  const result = garageVotingEnabled()
    ? await garageWeeklyResults(filters)
    : null;
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="trm-kicker">Tramassso / Comunidad</p>
      <h1 className="trm-display mt-4 text-4xl uppercase">Votación semanal.</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-400">
        Elige tu proyecto favorito con fotografía. Cada cuenta puede dar un voto
        por semana de Canarias, cambiarlo o retirarlo. No se puede votar un
        coche propio. No hay premios, puntos ni descuentos.
      </p>
      <Link className="trm-action mt-6" href="/garage#votar">
        Explorar proyectos y votar
      </Link>
      {!result?.ready ? (
        <p role="status" className="trm-surface mt-8 p-6 text-zinc-300">
          Votaciones aún no disponibles.
        </p>
      ) : (
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap gap-4 text-sm">
            <Countdown deadline={voteDeadline(result.week)}/>
            <a className="underline" href="#historial">Histórico de ganadores</a>
          </div>
          <p className="trm-kicker">{voteWeekLabel(result.week)} · Canarias</p>
          <h2 className="trm-display mt-3 text-2xl uppercase">
            Podio provisional.
          </h2>
          <form
            key={[filters.island, filters.band?.min].join("-")}
            action="/garage/votaciones"
            className="mt-6 flex flex-wrap items-end gap-3 text-sm"
          >
            <label className="grid gap-2">
              Isla del perfil
              <select
                className="rounded-xl border border-white/20 bg-zinc-900 p-3"
                name="isla"
                defaultValue={filters.island ?? ""}
              >
                <option value="">Todas las islas</option>
                {islands.map((i) => (
                  <option key={i.slug} value={i.slug}>
                    {i.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2">
              Potencia
              <select
                className="rounded-xl border border-white/20 bg-zinc-900 p-3"
                name="cv"
                defaultValue={filters.band?.min ?? ""}
              >
                <option value="">Todas las potencias</option>
                {powerBands.map((b) => (
                  <option key={b.min} value={b.min}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>
            <button className="trm-action">Filtrar</button>
            <Link className="trm-action-secondary" href="/garage/votaciones">
              Ver general
            </Link>
          </form>
          {result.entries.length ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.entries.map(({ car, votes },index) => {
              const place = competitionRank(result.entries,index);
              return (
                <article key={car.id} className={"min-w-0 rounded-3xl p-3 "+(["","border border-amber-400/60 bg-amber-500/10","border border-zinc-400/60 bg-zinc-400/10","border border-orange-700/60 bg-orange-900/20"][place]??"")}>
                  <p className="mb-3 text-sm font-bold text-orange-300">
                    {["","🥇","🥈","🥉"][place]??""} {place}º · {votes} {votes === 1 ? "voto" : "votos"}
                  </p>
                  <CarCard car={car} />
                </article>
              );})}
            </div>
          ) : (
            <p className="trm-surface mt-6 p-6 text-zinc-400">
              No hay proyectos con votos para esta selección esta semana.
            </p>
          )}
          <p className="mt-5 text-xs leading-6 text-zinc-500">
            Hasta doce proyectos por selección. La insignia corresponde al líder único de la clasificación general al cierre del domingo en Canarias. Los empates quedan registrados sin ganador.
          </p>
        </section>
      )}
      {result?.ready&&<History/>}
    </main>
  );
}
