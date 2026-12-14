import "server-only";
import { prisma } from "./prisma";
export type PartnerChoice = {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  instagram_url: string | null;
};
export async function activeBusiness(ownerId: string) {
  const store = await prisma.store.findFirst({
    where: { ownerId, verified: true, partnerId: { not: null } },
    select: { id: true, partnerId: true },
  });
  if (!store) return null;
  const rows = await prisma.$queryRaw<
    { id: string }[]
  >`SELECT id FROM public.partners WHERE id=${store.partnerId}::uuid`;
  return rows.length ? store : null;
}
