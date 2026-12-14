import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { isAdminRole } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";
import { persistentRateLimit } from "@/app/lib/community-security";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
import {
  marketAction,
  marketEnabled,
  marketPhoto,
} from "@/app/lib/marketplace";
const json = (body: object, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function POST(request: NextRequest) {
  if (
    !marketEnabled() ||
    blocksPreviewMutation(request.method, process.env, request.nextUrl.pathname)
  )
    return json({ error: "Mercadillo no disponible." }, 503);
  if (request.headers.get("origin") !== request.nextUrl.origin)
    return json({ error: "Origen no permitido." }, 403);
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return json({ error: "Inicia sesión." }, 401);
  let raw: unknown;
  try {
    const body = await request.text();
    if (body.length > 8000)
      return json({ error: "Solicitud demasiado grande." }, 413);
    raw = JSON.parse(body);
  } catch {
    return json({ error: "Solicitud inválida." }, 400);
  }
  const parsed = marketAction.safeParse(raw);
  if (!parsed.success) return json({ error: "Revisa los datos." }, 400);
  const d = parsed.data;
  try {
    const account = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, verificationRequired: true, emailVerifiedAt: true },
    });
    if (!account || (account.verificationRequired && !account.emailVerifiedAt))
      return json({ error: "Verifica tu cuenta." }, 403);
    if (
      !(
        await persistentRateLimit(
          "market:" + userId + ":" + d.action,
          d.action === "report"
            ? 5
            : d.action === "inquire"
              ? 10
              : d.action === "create"
                ? 5
                : 60,
          3600,
        )
      ).allowed
    )
      return json({ error: "Demasiadas solicitudes." }, 429);
    if (d.action === "report") {
      const listing = await prisma.marketplaceListing.findFirst({
        where: {
          id: d.id,
          marketplacePilot: true,
          status: "active",
          sellerId: { not: userId },
        },
        select: { id: true },
      });
      if (!listing) return json({ error: "Anuncio no disponible." }, 404);
      await prisma.marketplaceReport.createMany({
        data: [{ listingId: listing.id, reporterId: userId, reason: d.reason }],
        skipDuplicates: true,
      });
      return json({ ok: true });
    }
    if (d.action === "dismiss") {
      if (!isAdminRole(account.role))
        return json({ error: "Sin permiso." }, 403);
      const result = await prisma.marketplaceReport.updateMany({
        where: {
          id: d.id,
          resolvedAt: null,
          listing: { marketplacePilot: true },
        },
        data: { resolvedAt: new Date() },
      });
      return result.count
        ? json({ ok: true })
        : json({ error: "Denuncia ya revisada o no disponible." }, 409);
    }
    if (d.action === "create") {
      const l = d.listing;
      const cloud =
        process.env.CLOUDINARY_CLOUD_NAME ??
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ??
        "";
      if (l.imageUrl && !marketPhoto(l.imageUrl, cloud, userId))
        return json({ error: "Fotografía no válida." }, 400);
      const result = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtextextended(${"market:" + userId},0))`;
        if (
          (await tx.marketplaceListing.count({
            where: {
              sellerId: userId,
              marketplacePilot: true,
              status: { in: ["pending", "active"] },
            },
          })) >= 10
        )
          return null;
        return tx.marketplaceListing.create({
          data: {
            title: l.title,
            description: l.description,
            price: l.price,
            category: l.category,
            condition: l.condition,
            location: l.location,
            imageUrls: l.imageUrl ? JSON.stringify([l.imageUrl]) : null,
            sellerId: userId,
            status: "pending",
            marketplacePilot: true,
          },
          select: { id: true },
        });
      });
      return result
        ? json({ ok: true, id: result.id }, 201)
        : json({ error: "Máximo de diez anuncios activos o pendientes." }, 409);
    }
    if (d.action === "approve" || d.action === "hide") {
      if (!isAdminRole(account.role))
        return json({ error: "Sin permiso." }, 403);
      const changed = await prisma.marketplaceListing.updateMany({
        where: {
          id: d.id,
          marketplacePilot: true,
          status:
            d.action === "approve" ? "pending" : { in: ["pending", "active"] },
        },
        data: { status: d.action === "approve" ? "active" : "hidden" },
      });
      return changed.count
        ? json({ ok: true })
        : json({ error: "Anuncio no disponible." }, 409);
    }
    if (d.action === "close" || d.action === "withdraw") {
      const changed = await prisma.marketplaceListing.updateMany({
        where: {
          id: d.id,
          sellerId: userId,
          marketplacePilot: true,
          status:
            d.action === "close" ? "active" : { in: ["active", "pending"] },
        },
        data: { status: d.action === "close" ? "sold" : "hidden" },
      });
      return changed.count
        ? json({ ok: true })
        : json({ error: "Anuncio no disponible." }, 409);
    }
    if (d.action === "inquire") {
      const listing = await prisma.marketplaceListing.findFirst({
        where: {
          id: d.id,
          marketplacePilot: true,
          status: "active",
          sellerId: { not: userId },
        },
        select: { id: true },
      });
      if (!listing) return json({ error: "Anuncio no disponible." }, 404);
      try {
        await prisma.marketplaceInquiry.create({
          data: { listingId: listing.id, buyerId: userId, message: d.message },
        });
      } catch (e) {
        if (e && typeof e === "object" && "code" in e && e.code === "P2002")
          return json(
            { error: "Ya has enviado una consulta sobre este anuncio." },
            409,
          );
        throw e;
      }
      return json({ ok: true }, 201);
    }
    if (d.action === "reply") {
      const changed = await prisma.marketplaceInquiry.updateMany({
        where: {
          id: d.id,
          reply: null,
          listing: {
            sellerId: userId,
            marketplacePilot: true,
            status: { in: ["active", "sold"] },
          },
        },
        data: { reply: d.message },
      });
      return changed.count
        ? json({ ok: true })
        : json({ error: "Consulta no disponible o ya respondida." }, 409);
    }
    return json({ error: "Acción inválida." }, 400);
  } catch {
    return json({ error: "No se pudo completar la operación." }, 503);
  }
}
