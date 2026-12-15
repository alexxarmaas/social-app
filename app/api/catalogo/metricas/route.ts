import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/app/lib/prisma";
import { persistentRateLimit } from "@/app/lib/community-security";
import { sponsorDay } from "@/app/lib/sponsor-metrics";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
const schema = z
  .object({
    storeId: z.string().uuid(),
    productId: z.string().uuid().optional(),
    kind: z.enum(["view", "contact"]),
  })
  .strict();
const reply = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });
export async function POST(req: NextRequest) {
  if (
    blocksPreviewMutation("POST", process.env, req.nextUrl.pathname) ||
    req.headers.get("origin") !== req.nextUrl.origin
  )
    return reply(403);
  if (req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1")
    return reply(204);
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 512
  )
    return reply(400);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply(400);
  if (!(await persistentRateLimit("catalog-metrics-global", 600, 60)).allowed)
    return reply(429);
  const { storeId, productId, kind } = parsed.data;
  const subject = productId ?? storeId;
  await prisma.$executeRaw`INSERT INTO public."BusinessDaily" ("storeId","subjectId",day,views,contacts)
 SELECT s.id,${subject},${sponsorDay(new Date())}::date,${kind === "view" ? 1 : 0}::int,${kind === "contact" ? 1 : 0}::int
 FROM public."Store" s JOIN public.partners p ON p.id=s."partnerId"
 WHERE s.id=${storeId} AND s.published AND s.verified
 AND (${!productId} OR EXISTS(SELECT FROM public."BusinessProduct" b WHERE b.id=${subject} AND b."storeId"=s.id AND b.visible))
 ON CONFLICT ("storeId",day,"subjectId") DO UPDATE SET views="BusinessDaily".views+excluded.views,contacts="BusinessDaily".contacts+excluded.contacts`;
  return reply(204);
}
