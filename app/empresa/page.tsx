import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { activeBusiness } from "@/app/lib/business-store";
import { Catalog } from "@/components/business/Business";
export const metadata = {
  title: "Mi empresa",
  robots: { index: false, follow: false },
};
export default async function BusinessPage({
  searchParams,
}: {
  searchParams: Promise<{ publicar?: string }>;
}) {
  const publish = (await searchParams).publicar === "1";
  const id = (await getServerSession(authOptions))?.user?.id;
  if (!id)
    redirect(
      "/login?next=" +
        encodeURIComponent(publish ? "/empresa?publicar=1" : "/empresa"),
    );
  const active = await activeBusiness(id);
  const store = active
    ? await prisma.store.findFirst({
        where: { id: active.id, ownerId: id, verified: true },
        include: { products: { orderBy: { updatedAt: "desc" } } },
      })
    : null;
  if (publish && store?.published) redirect("/empresa");
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 text-white">
      <p className="trm-kicker">Tramassso / Empresas</p>
      <h1 className="mt-4 text-2xl font-bold leading-tight [overflow-wrap:anywhere]">
        {store?.name ?? "Mi empresa"}
      </h1>
      {store ? (
        <Catalog
          key={store.id + String(publish)}
          store={store}
          publish={publish}
        />
      ) : (
        <section className="trm-surface mt-6 space-y-4 p-6">
          <h2 className="text-xl font-bold">Sin empresa activa</h2>
          <p>
            Para gestionar un colaborador, solicita la vinculación indicando tu
            alias y el nombre del negocio. El equipo comprobará tu relación con
            la empresa.
          </p>
          <a
            className="trm-action"
            href="mailto:partnerships@tramassso.com?subject=Vincular%20empresa"
          >
            Solicitar acceso
          </a>
        </section>
      )}
    </main>
  );
}
