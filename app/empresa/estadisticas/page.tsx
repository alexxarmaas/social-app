import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { activeBusiness } from "@/app/lib/business-store";
import { sponsorWindow, csvCell } from "@/app/lib/sponsor-metrics";
import { summarize } from "@/app/lib/catalog";
export const metadata = {
  title: "Estadísticas de empresa",
  robots: { index: false, follow: false },
};
export default async function Report({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const ownerId = (await getServerSession(authOptions))?.user?.id;
  if (!ownerId) redirect("/login?next=%2Fempresa%2Festadisticas");
  const active = await activeBusiness(ownerId);
  if (!active) redirect("/empresa");
  const { start, end, days, period } = sponsorWindow(
    new Date(),
    (await searchParams).days,
  );
  const store = await prisma.store.findFirst({
    where: { ownerId, id: active.id, verified: true },
    select: {
      id: true,
      name: true,
      products: { select: { id: true, title: true } },
      metrics: {
        where: { day: { gte: start, lte: end } },
        orderBy: { day: "asc" },
      },
    },
  });
  if (!store) redirect("/empresa");
  const { daily, ranking } = summarize(store.metrics, start, days);
  const labels = new Map(store.products.map((p) => [p.id, p.title]));
  labels.set(store.id, "Escaparate");
  const title = (id: string) => labels.get(id) ?? "Ficha eliminada";
  const max = Math.max(1, ...daily.flatMap((d) => [d.views, d.contacts]));
  const csv = [
    ["Fecha", "Ficha", "ID", "Visitas", "Clics WhatsApp"],
    ...store.metrics.map((m) => [
      m.day.toISOString().slice(0, 10),
      title(m.subjectId),
      m.subjectId,
      m.views,
      m.contacts,
    ]),
  ]
    .map((r) => r.map(csvCell).join(";"))
    .join("\r\n");
  const fmt = (d: Date) => d.toLocaleDateString("es-ES", { timeZone: "UTC" });
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 text-white">
      <Link className="text-orange-400" href="/empresa">
        ← Mi empresa
      </Link>
      <h1 className="my-4 text-2xl font-bold">Estadísticas · {store.name}</h1>
      <div className="flex flex-wrap gap-2">
        {["today", "yesterday", "7", "30", "90"].map((k) => (
          <Link
            className={period === k ? "trm-action" : "trm-action-secondary"}
            key={k}
            href={"/empresa/estadisticas?days=" + k}
          >
            {k === "today" ? "Hoy" : k === "yesterday" ? "Ayer" : k + " días"}
          </Link>
        ))}
        {store.metrics.length > 0 && (
          <a
            download={
              "catalogo-" + daily[0].date + "_" + daily[days - 1].date + ".csv"
            }
            href={
              "data:text/csv;charset=utf-8,%EF%BB%BF" + encodeURIComponent(csv)
            }
            className="trm-action-secondary"
          >
            Descargar CSV
          </a>
        )}
      </div>
      <p className="my-4 text-sm text-zinc-400">
        {fmt(start)} – {fmt(end)} · Hora canaria. Se cuentan aperturas del
        escaparate y las fichas, y clics en WhatsApp. No son visitantes únicos
        ni mensajes confirmados.
      </p>
      {!store.metrics.length ? (
        <p className="trm-surface p-6">
          Sin actividad registrada en este periodo. Los datos se recogen desde
          la publicación del escaparate.
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["views", "contacts"] as const).map((k) => (
              <div key={k} className="trm-surface p-6">
                <p className="trm-kicker">
                  {k === "views" ? "Visitas" : "Clics en WhatsApp"}
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {daily.reduce((total, d) => total + d[k], 0)}
                </p>
              </div>
            ))}
          </div>
          <section className="trm-surface my-5 p-5">
            <h2 className="mb-4 text-lg font-bold">Evolución diaria</h2>
            <p className="mb-3 text-xs">
              <span className="text-orange-400">Visitas</span> · Clics en
              WhatsApp
            </p>
            <div className="max-h-80 overflow-y-auto">
              {daily
                .slice()
                .reverse()
                .map((d) => (
                  <div
                    key={d.date}
                    className="grid grid-cols-[4rem_1fr_5rem] items-center gap-2 py-2 text-sm tabular-nums"
                  >
                    <span>
                      {d.date.slice(5).split("-").reverse().join("/")}
                    </span>
                    <div aria-hidden="true" className="space-y-1">
                      <div
                        className="h-2 rounded bg-orange-500"
                        style={{ width: (100 * d.views) / max + "%" }}
                      />
                      <div
                        className="h-1 rounded bg-white"
                        style={{ width: (100 * d.contacts) / max + "%" }}
                      />
                    </div>
                    <span className="text-right">
                      {d.views} / {d.contacts}
                    </span>
                  </div>
                ))}
            </div>
          </section>
          <section className="trm-surface p-5">
            <h2 className="mb-4 text-lg font-bold">Páginas más visitadas</h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Página</th>
                  <th>Visitas</th>
                  <th>WhatsApp</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((r) => (
                  <tr key={r.id} className="border-t border-white/10">
                    <td className="break-all py-3 pr-2">{title(r.id)}</td>
                    <td>{r.views}</td>
                    <td>{r.contacts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}
