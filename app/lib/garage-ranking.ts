import { identifyEventIsland, islands } from "./event-islands";

export const powerBands = [
  { label: "Hasta 150 CV", min: 1, max: 150 },
  { label: "151 a 250 CV", min: 151, max: 250 },
  { label: "Más de 250 CV", min: 251, max: Infinity },
];

export function rankingFilters(params: Record<string, unknown>) {
  return {
    island: islands.find((i) => i.slug === params.isla)?.slug,
    band: powerBands.find((b) => String(b.min) === params.cv),
  };
}

export function matchesRanking(
  car: { horsepower: number | null; owner: { location: string | null } },
  { island, band }: ReturnType<typeof rankingFilters>,
) {
  return (
    (!island || identifyEventIsland(car.owner.location ?? "") === island) &&
    (!band ||
      (car.horsepower !== null &&
        car.horsepower >= band.min &&
        car.horsepower <= band.max))
  );
}
