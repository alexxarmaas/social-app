import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { persistentRateLimit } from "@/app/lib/community-security";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";

const input = z
  .object({
    password: z.string().min(1).max(128),
    confirmation: z.literal("ELIMINAR"),
  })
  .strict();
const error = (message: string, status: number) =>
  NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );

export async function DELETE(request: NextRequest) {
  if (
    blocksPreviewMutation(
      request.method,
      process.env,
      request.nextUrl.pathname,
    ) ||
    request.headers.get("origin") !== request.nextUrl.origin
  )
    return error("Operación no permitida.", 403);
  const id = (await getServerSession(authOptions))?.user?.id;
  if (!id) return error("Inicia sesión.", 401);
  if (!(await persistentRateLimit("delete-account:" + id, 5, 3600)).allowed)
    return error("Demasiados intentos. Espera una hora.", 429);
  if (Number(request.headers.get("content-length")) > 2048)
    return error("Solicitud demasiado grande.", 413);
  const data = input.safeParse(await request.json().catch(() => null));
  if (!data.success)
    return error("Introduce tu contraseña y escribe ELIMINAR.", 400);
  const user = await prisma.user.findUnique({
    where: { id },
    select: { password: true },
  });
  if (!user || !(await bcrypt.compare(data.data.password, user.password)))
    return error("Contraseña incorrecta.", 403);

  try {
    const deleted = await prisma.$transaction(
      async (tx) => {
        // Lock before checking ownership so a concurrent transfer cannot cascade into a club.
        await tx.$queryRaw`SELECT id FROM public."User" WHERE id=${id} FOR UPDATE`;
        const member = await tx.user.findUnique({
          where: { id },
          select: {
            role: true,
            password: true,
            email: true,
            avatar: true,
            banner: true,
            _count: {
              select: {
                ownedClubs: true,
                ownedStores: true,
                createdEvents: true,
                eventPhotos: true,
                posts: { where: { imageUrl: { not: null } } },
                cars: {
                  where: {
                    OR: [{ imageUrl: { not: null } }, { photos: { some: {} } }],
                  },
                },
                marketplaceListings: { where: { imageUrls: { not: null } } },
              },
            },
          },
        });
        if (
          !member ||
          member.role !== "user" ||
          member.password !== user.password ||
          member.avatar ||
          member.banner ||
          Object.values(member._count).some(Boolean)
        )
          return false;
        const registrations = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM public.event_registrations
        WHERE user_id=${id} OR lower(email)=lower(${member.email}) LIMIT 1`;
        if (
          registrations.length ||
          (await tx.recceMindStage.count({ where: { ownerId: id } }))
        )
          return false;
        await tx.postReport.deleteMany({ where: { reporterId: id } });
        await tx.user.delete({ where: { id } });
        return true;
      },
      { isolationLevel: "Serializable" },
    );
    if (!deleted)
      return error(
        "Tu cuenta requiere revisión por sus permisos, imágenes o datos vinculados. Solicita la baja al equipo. No se ha eliminado nada.",
        409,
      );
    return new NextResponse(null, { status: 204 });
  } catch {
    return error(
      "No se pudo completar la baja. Vuelve a intentarlo o contacta con el equipo.",
      503,
    );
  }
}
