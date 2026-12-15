import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";
export const storefronts = cache(async () => {
  const partners = await prisma.$queryRaw<
    { id: string }[]
  >`SELECT id FROM public.partners`;
  return prisma.store.findMany({
    where: {
      published: true,
      verified: true,
      partnerId: { in: partners.map((p) => p.id) },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      island: true,
      location: true,
      description: true,
      phone: true,
      logo: true,
      banner: true,
      website: true,
      instagram: true,
      openingHours: true,
      partnerId: true,
      updatedAt: true,
      products: {
        where: { visible: true },
        orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
        select: {
          id: true,
          title: true,
          description: true,
          image: true,
          kind: true,
          brand: true,
          category: true,
          availability: true,
          cents: true,
          previousCents: true,
          featured: true,
          updatedAt: true,
        },
      },
    },
  });
});
export type Shop = Awaited<ReturnType<typeof storefronts>>[number];
export type Item = Shop["products"][number];
export async function findProduct(id: string) {
  const stores = await storefronts();
  for (const store of stores) {
    const item = store.products.find((p) => p.id === id);
    if (item) return { store, item };
  }
  return null;
}
