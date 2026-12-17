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
      <Link className="trm-action mt-6" href="/garage">
        Explorar proyectos y votar
      </Link>
      {!result?.ready ? (
        <p role="status" className="trm-surface mt-8 p-6 text-zinc-300">
          Votaciones aún no disponibles.
        </p>
      ) : (
        <section className="mt-10">
          <p className="trm-kicker">{voteWeekLabel(result.week)} · Canarias</p>
          <h2 className="trm-display mt-3 text-2xl uppercase">
            Resultados provisionales.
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
              {result.entries.map(({ car, votes }) => (
                <article key={car.id} className="min-w-0">
                  <p className="mb-3 text-sm font-bold text-orange-300">
                    {votes} {votes === 1 ? "voto" : "votos"}
                  </p>
                  <CarCard car={car} />
                </article>
              ))}
            </div>
          ) : (
            <p className="trm-surface mt-6 p-6 text-zinc-400">
              No hay proyectos con votos para esta selección esta semana.
            </p>
          )}
          <p className="mt-5 text-xs leading-6 text-zinc-500">
            Hasta doce proyectos con más votos; empates con el mismo recuento no
            implican un ganador. El proyecto rotativo de portada es
            independiente.
          </p>
        </section>
      )}
    </main>
  );
}
