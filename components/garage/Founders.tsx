import { prisma } from "@/app/lib/prisma";

type Award = { slot: number; carId: string | null; ownerId: string | null };

export async function garageFounders() {
  try {
    return await prisma.$queryRaw<Award[]>`
      SELECT slot, "carId", "ownerId" FROM public."GarageFounder" ORDER BY slot LIMIT 50
    `;
  } catch (error) {
    // Older databases must never advertise 50 free slots during rollout.
    console.error("Garage founder roster unavailable", error);
    return null;
  }
}

export function FounderBadge({ slot }: { slot?: number }) {
  if (!slot) return null;
  return (
    <span className="my-2 inline-flex w-fit items-center gap-2 rounded-full border border-orange-400/50 bg-orange-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-300">
      <span aria-hidden="true">★</span> Fundador · {String(slot).padStart(2, "0")}/50
    </span>
  );
}

export async function FounderProfile({ ownerId }: { ownerId: string }) {
  const owned = (await garageFounders())?.filter(row => row.ownerId === ownerId);
  if (!owned?.length) return null;
  return <div className="flex flex-wrap gap-2">{owned.map(row => <FounderBadge key={row.slot} slot={row.slot} />)}</div>;
}

export function FounderProgress({ count }: { count: number }) {
  const left = 50 - count;
  return (
    <section className="trm-surface mt-6 p-5" aria-label="Fundadores del Garage">
      <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
        <span className="text-orange-400">Fundadores del Garage · {count}/50</span>
        <span>{left === 0 ? "Las 50 insignias ya tienen dueño" : left === 1 ? "Queda 1 plaza" : "Quedan " + left + " plazas"}</span>
      </div>
      <div role="progressbar" aria-label="Insignias entregadas" aria-valuemin={0} aria-valuemax={50} aria-valuenow={count}
        className="my-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-orange-500" style={{ width: count * 2 + "%" }} />
      </div>
      <p className="text-sm leading-6 text-zinc-300">Los primeros 50 coches con foto del Garage reciben una insignia de fundador permanente en el perfil de su propietario. Puedes seguir añadiendo coches aunque se agoten las insignias.</p>
    </section>
  );
}

export async function FounderCampaign() {
  const awards = await garageFounders();
  return awards && awards.length < 50 ? <FounderProgress count={awards.length} /> : null;
}
