type CalendarEvent = { id: string; date: string; title: string; location: string };
const monthKeyFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Atlantic/Canary", year: "numeric", month: "2-digit" });
const monthLabelFormatter = new Intl.DateTimeFormat("es-ES", { timeZone: "Atlantic/Canary", year: "numeric", month: "long" });

export function groupEventsByMonth<T extends CalendarEvent>(events: T[]) {
  const groups = new Map<string, { key: string; label: string; events: T[] }>();
  for (const event of [...events].sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))) {
    const date = new Date(event.date);
    if (!Number.isFinite(date.getTime())) continue;
    const parts = monthKeyFormatter.formatToParts(date);
    const key = parts.find(p=>p.type==="year")?.value + "-" + parts.find(p=>p.type==="month")?.value;
    if (!groups.has(key)) groups.set(key,{key,label:monthLabelFormatter.format(date),events:[]});
    groups.get(key)?.events.push(event);
  }
  return [...groups.values()];
}

export function eventRegistrationClosed(startDate: string, now = Date.now()) {
  const start = Date.parse(startDate);
  return !Number.isFinite(start) || start <= now;
}

export function publishedAlbums<T extends { gallery_urls: string[] }>(events: T[]) {
  return events.filter(event=>event.gallery_urls.length > 0);
}
