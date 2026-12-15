import "server-only";
import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { prisma } from "./prisma";

export const currentMember = cache(
  async () => (await getServerSession(authOptions))?.user?.id,
);
export const savedProducts = cache(async () => {
  const userId = await currentMember();
  const rows = userId
    ? await prisma.productFavorite.findMany({
        where: { userId },
        select: { productId: true },
      })
    : [];
  return { userId, ids: new Set(rows.map((row) => row.productId)) };
});
