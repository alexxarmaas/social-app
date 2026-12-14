import { buildPremiumMetadata } from "@/app/lib/seo";
import Link from "next/link";
import TramasssoIcon from "@/components/ui/TramasssoIcon";

export const metadata = buildPremiumMetadata({ title: "Sobre Tramassso: cultura del motor en Canarias", description: "Conoce la comunidad del motor nacida en Gran Canaria, sus objetivos, proyectos y encuentros.", path: "/about" });

export default function Page() {
  return (
    <main className="min-h-screen bg-[#08090a] px-4 py-12 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <span className="trm-pill"><TramasssoIcon name="location" frame={false} size="sm" /> Gran Canaria</span>
        <h1 className="mt-5 uppercase">Sobre Tramassso</h1>
        <p className="mt-4 max-w-2xl leading-7 text-zinc-300">Tramassso nació en Gran Canaria para juntar a quienes disfrutan del motor. Aquí puedes seguir la historia de un coche, conocer a quien lo prepara y coincidir en la próxima quedada.</p>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {([
            ["garage", "Garage", "Comparte la primera foto de tu coche y documenta cada cambio.", "/garage"],
            ["clubs", "Clubes", "Encuentra gente con tus mismos gustos o crea un club con tus amigos.", "/clubs"],
            ["events", "Quedadas", "Consulta el calendario y revive los encuentros de la comunidad.", "/events"],
          ] as const).map(([icon,title,description,href]) => (
            <Link key={href} href={href} className="trm-discovery-card directory-card block p-6">
              <div className="flex items-center justify-between">
                <TramasssoIcon name={icon} size="lg" />
                <TramasssoIcon name="arrow" frame={false} size="sm" className="text-orange-400" />
              </div>
              <h2 className="trm-card-title mt-5 text-lg">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{description}</p>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="trm-action" href="/members">Conocer a la comunidad</Link>
          <Link className="trm-action-secondary" href="/who-are-we">Quiénes somos</Link>
        </div>
      </div>
    </main>
  );
}
