import {BONOA_PUBLIC_URL} from "@/app/lib/bonoa-link";
import TramasssoIcon from "@/components/ui/TramasssoIcon";

export default function BonoaLink(){
 return <section aria-labelledby="bonoa-heading" className="trm-surface mt-10 flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
  <div className="min-w-0 flex-1">
   <p className="trm-kicker">Tramassso / Bonoa</p>
   <h2 id="bonoa-heading" className="trm-display mt-3 text-2xl uppercase">Descubre Bonoa.</h2>
   <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">Consulta los bonos, promociones y recompensas disponibles en Bonoa. Las condiciones y la gestión de las ventajas pertenecen a esa plataforma.</p>
  </div>
  <a href={BONOA_PUBLIC_URL} className="trm-action">Ir a Bonoa <TramasssoIcon name="arrow" frame={false} size="sm"/></a>
 </section>;
}
