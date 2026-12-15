import { missingContact } from "@/app/lib/publication";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { isAdminRole } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";
import { businessAction, limit, validBusinessImage } from "@/app/lib/business";
import type { PartnerChoice } from "@/app/lib/business-store";
import { persistentRateLimit } from "@/app/lib/community-security";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { status });
const ok = () => NextResponse.json({ ok: true });
export async function POST(req: NextRequest) {
  if (
    blocksPreviewMutation(req.method, process.env, req.nextUrl.pathname) ||
    req.headers.get("origin") !== req.nextUrl.origin
  )
    return fail("Origen no permitido.", 403);
  const ownerId = (await getServerSession(authOptions))?.user?.id;
  if (!ownerId) return fail("Inicia sesión.", 401);
  if (Number(req.headers.get("content-length")) > 24000)
    return fail("Solicitud demasiado grande.", 413);
  const parsed = businessAction.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    if (parsed.error.issues.some((issue) => issue.path[0] === "phone"))
      return fail(
        "Revisa el WhatsApp. Usa solo números, espacios y el prefijo del país.",
      );
    if (
      parsed.error.issues.some((issue) =>
        ["website", "instagram"].includes(String(issue.path[0])),
      )
    )
      return fail(
        "Revisa la web y el Instagram del negocio. Los enlaces deben empezar por https://.",
      );
    return fail(
      "Revisa los campos y los precios. En ofertas el precio anterior debe superar al actual.",
    );
  }
  const d = parsed.data;
  if (!(await persistentRateLimit("business:" + ownerId, 120, 3600)).allowed)
    return fail("Demasiadas operaciones.", 429);
  try {
    const account = await prisma.user.findUnique({
      where: { id: ownerId },
      select: { role: true, emailVerifiedAt: true, verificationRequired: true },
    });
    if (!account || (account.verificationRequired && !account.emailVerifiedAt))
      return fail("Verifica tu cuenta.", 403);
    if (d.action === "access" || d.action === "link") {
      if (!isAdminRole(account.role)) return fail("Sin permiso.", 403);
      if (d.action === "access") {
        const updated = await prisma.store.updateMany({
          where: { id: d.id, partnerId: { not: null } },
          data: { verified: d.verified },
        });
        if (!updated.count) return fail("Empresa no disponible.", 404);
        revalidatePath("/partners/[id]", "page");
        return ok();
      }
      const user = await prisma.user.findFirst({
        where: {
          email: d.email,
          username: d.username,
          OR: [
            { verificationRequired: false },
            { emailVerifiedAt: { not: null } },
          ],
        },
        select: { id: true },
      });
      if (!user)
        return fail(
          "El alias y correo no coinciden con una cuenta habilitada.",
        );
      const [p] = await prisma.$queryRaw<
        PartnerChoice[]
      >`SELECT id,name,description,logo_url,website_url,instagram_url FROM public.partners WHERE id=${d.partnerId}::uuid`;
      if (!p) return fail("Colaborador no disponible.", 404);
      await prisma.store.create({
        data: {
          ownerId: user.id,
          partnerId: p.id,
          name: p.name,
          description: p.description,
          logo: p.logo_url,
          website: p.website_url,
          instagram: p.instagram_url,
          verified: true,
        },
      });
      return ok();
    }
    const result = await prisma.$transaction(async (tx) => {
      const [store] = await tx.$queryRaw<
        { id: string; logo: string | null; banner: string | null }[]
      >`SELECT s.id,s.logo,s.banner FROM public."Store" s JOIN public.partners p ON p.id=s."partnerId" WHERE s."ownerId"=${ownerId} AND s.verified FOR UPDATE OF s`;
      if (!store) return fail("Empresa desactivada o sin vincular.", 403);
      const valid = (url: string) =>
        validBusinessImage(
          url,
          ownerId,
          process.env.CLOUDINARY_CLOUD_NAME ??
            process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ??
            "",
        );
      if (d.action === "profile") {
        const missing = missingContact(d);
        if (d.published && missing)
          return fail("Para publicar, completa " + missing + ".");
        if (
          (d.logo !== store.logo && !valid(d.logo)) ||
          (d.banner !== store.banner && !valid(d.banner))
        )
          return fail("Imagen no válida.");
        const {
          name,
          description,
          location,
          openingHours,
          phone,
          website,
          instagram,
          logo,
          banner,
        } = d;
        await tx.store.update({
          where: { id: store.id },
          data: {
            name,
            description,
            location,
            island: d.island,
            published: d.published,
            openingHours,
            phone,
            website,
            instagram,
            logo,
            banner,
          },
        });
        return ok();
      }
      const storeId = store.id;
      const conflict = () =>
        fail(
          "La ficha ha cambiado o ya no está disponible. Recarga la página.",
          409,
        );
      if (d.action === "save") {
        const {
          kind,
          title,
          description,
          category,
          brand,
          availability,
          image,
          price: cents,
        } = d;
        if (!valid(image)) return fail("Imagen no válida.");
        const data = {
          kind,
          title,
          description,
          category,
          brand,
          availability,
          image,
          cents,
          previousCents: d.previousPrice,
          featured: d.featured,
        };
        if (d.edit)
          return (
            await tx.businessProduct.updateMany({
              where: { storeId, ...d.edit },
              data,
            })
          ).count
            ? ok()
            : conflict();
        if ((await tx.businessProduct.count({ where: { storeId } })) >= limit)
          return fail("Has alcanzado el límite de 50 fichas.", 409);
        await tx.businessProduct.create({ data: { ...data, storeId } });
        return ok();
      }
      const where = { storeId, id: d.id, updatedAt: d.updatedAt };
      const result =
        d.action === "delete"
          ? await tx.businessProduct.deleteMany({ where })
          : await tx.businessProduct.updateMany({
              where,
              data: { visible: d.visible },
            });
      return result.count ? ok() : conflict();
    });
    if (result.ok && d.action === "profile")
      revalidatePath("/partners/[id]", "page");
    return result;
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "P2002")
      return fail(
        "La empresa, el nombre o la cuenta ya están vinculados.",
        409,
      );
    return fail("No se pudo guardar el cambio.", 503);
  }
}
