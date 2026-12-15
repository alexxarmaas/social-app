import { publicationStatus } from "@/app/lib/publication";
import { redirect } from "next/navigation";
import { getCurrentAdminSession } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";
import { Companies } from "@/components/business/Business";
export default async function CompaniesPage() {
  if (!(await getCurrentAdminSession())) redirect("/login");
  const partners = await prisma.$queryRaw<
    { id: string; name: string }[]
  >`SELECT id,name FROM public.partners ORDER BY name`;
  const stores = await prisma.store.findMany({
    where: { partnerId: { not: null } },
    select: {
      id: true,
      partnerId: true,
      name: true,
      verified: true,
      published: true,
      island: true,
      phone: true,
      products: { where: { visible: true }, select: { id: true } },
      owner: { select: { username: true } },
      _count: { select: { products: true } },
    },
    orderBy: { name: "asc" },
  });
  const linked = new Set(partners.map((p) => p.id));
  const companies = stores.map(
    ({ phone, island, products, published, ...store }) => ({
      ...store,
      status: publicationStatus(
        { phone, island, published, verified: store.verified },
        linked.has(store.partnerId ?? ""),
        products.length,
      ),
    }),
  );
  return (
    <main className="mx-auto max-w-5xl">
      <p className="trm-kicker">Administración / Directorio</p>
      <h1 className="my-5 font-aeroblade text-2xl">Empresas</h1>
      <Companies partners={partners} stores={companies} />
    </main>
  );
}
