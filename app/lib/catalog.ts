import { normalizeLocation } from "./event-islands";
export function phoneNumber(value: string | null) {
  const n = value?.replace(/\s/g, "").replace(/^\+|^00/, "") || "";
  return /^[6789]\d{8}$/.test(n)
    ? "34" + n
    : /^[1-9]\d{9,14}$/.test(n)
      ? n
      : "";
}
export const money = (cents: number | null) =>
  cents === null
    ? "Precio a consultar"
    : (cents / 100).toLocaleString("es-ES", {
        style: "currency",
        currency: "EUR",
      });
export function matches(
  item: {
    title: string;
    description: string;
    brand: string;
    category: string;
    kind: string;
    previousCents?: number | null;
    featured?: boolean;
  },
  store: { id: string; name: string; island: string },
  filters: Record<string, string>,
) {
  const { q, isla, categoria, marca, empresa, tipo } = filters;
  const text = normalizeLocation(
    [item.title, item.description, item.brand, item.category, store.name].join(
      " ",
    ),
  );
  return (
    (filters.oferta !== "1" || item.previousCents != null) &&
    (filters.destacado !== "1" || item.featured) &&
    (!isla || store.island === isla) &&
    (!empresa || store.id === empresa) &&
    (!categoria || item.category === categoria) &&
    (!marca || item.brand === marca) &&
    (!tipo || item.kind === tipo) &&
    normalizeLocation(q || "")
      .split(" ")
      .every((word) => text.includes(word))
  );
}
export type Daily = {
  subjectId: string;
  day: Date;
  views: number;
  contacts: number;
};
export function summarize(rows: Daily[], start: Date, days: number) {
  const daily = Array.from({ length: days }, (_, i) => ({
    date: new Date(start.getTime() + 86400000 * i).toISOString().slice(0, 10),
    views: 0,
    contacts: 0,
  }));
  const ranking = new Map<
    string,
    { id: string; views: number; contacts: number }
  >();
  for (const row of rows) {
    const slot =
      daily[Math.floor((row.day.getTime() - start.getTime()) / 86400000)];
    if (!slot) continue;
    const entry = ranking.get(row.subjectId) ?? {
      id: row.subjectId,
      views: 0,
      contacts: 0,
    };
    for (const target of [entry, slot]) {
      target.views += row.views;
      target.contacts += row.contacts;
    }
    ranking.set(row.subjectId, entry);
  }
  return {
    daily,
    ranking: [...ranking.values()].sort(
      (a, b) => b.views - a.views || b.contacts - a.contacts,
    ),
  };
}
