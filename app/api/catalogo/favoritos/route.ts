import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/prisma";
import { currentMember } from "@/app/lib/product-favorites";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
import { persistentRateLimit } from "@/app/lib/community-security";

export async function POST(req: NextRequest) {
  const reply = (status: number) => new Response(null, { status });
  if (
    blocksPreviewMutation("POST", process.env) ||
    req.headers.get("origin") !== req.nextUrl.origin
  )
    return reply(403);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 512
  )
    return reply(400);
  const input = z
    .object({ productId: z.string().uuid(), saved: z.boolean() })
    .strict()
    .safeParse(await req.json().catch(() => null));
  if (!input.success) return reply(400);
  const userId = await currentMember();
  if (!userId) return reply(401);
  if (!(await persistentRateLimit("product-fav:" + userId, 120, 60)).allowed)
    return reply(429);
  const { productId, saved } = input.data;
  if (!saved) {
    await prisma.productFavorite.deleteMany({ where: { userId, productId } });
  } else {
    const rows = await prisma.$queryRaw<{ id: string }[]>`
      WITH active AS (
        SELECT b.id FROM public."BusinessProduct" b
        JOIN public."Store" s ON b."storeId"=s.id
        JOIN public.partners p ON s."partnerId"=p.id
        WHERE b.id=${productId} AND b.visible AND s.published AND s.verified
      ), inserted AS (
        INSERT INTO public."ProductFavorite" ("userId","productId")
        SELECT ${userId},id FROM active ON CONFLICT DO NOTHING
      ) SELECT id FROM active`;
    if (!rows.length) return reply(404);
  }
  return reply(204);
}
