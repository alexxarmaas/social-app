import { buildPremiumMetadata } from "@/app/lib/seo";
import Link from "next/link";
import TramasssoIcon from "@/components/ui/TramasssoIcon";

export const metadata = buildPremiumMetadata({ title: "Quiénes somos", description: "Descubre el equipo, la historia y la identidad de Tramassso.", path: "/who-are-we" });

export default function Page() {
  return (
    <main className="min-h-screen bg-[#08090a] px-4 py-12 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <span className="trm-pill"><TramasssoIcon name="location" frame={false} size="sm" /> Gran Canaria</span>
        <h1 className="mt-5 uppercase">Quiénes somos</h1>
        <p className="mt-4 max-w-2xl leading-7 text-zinc-300">Todo empezó con encuentros de fin de semana en Gran Canaria. Creamos Tramassso para seguir en contacto entre quedadas y compartir lo que ocurre en cada garaje.</p>
        <section className="trm-surface mt-8 flex flex-wrap items-center gap-5 p-6 sm:p-8">
          <TramasssoIcon name="clubs" size="lg" />
          <div className="flex-1 basis-52">
            <p className="trm-kicker">Fundador y CEO</p>
            <h2 className="trm-card-title mt-2 text-xl">Alejandro Armas</h2>
            <p className="mt-2 text-sm text-zinc-400">Aficionado a la cultura JDM.</p>
          </div>
          <Link className="trm-action-secondary" href="/about">Sobre Tramassso</Link>
        </section>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="trm-action" href="/events">Ver eventos</Link>
          <Link className="trm-action-secondary" href="/members">Conocer a la comunidad</Link>
        </div>
      </div>
    </main>
  );
}
