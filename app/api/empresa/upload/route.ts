import { NextRequest, NextResponse } from "next/server";
import { signedImage } from "@/app/lib/signed-image";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { activeBusiness } from "@/app/lib/business-store";
import { persistentRateLimit } from "@/app/lib/community-security";
import { blocksPreviewMutation } from "@/app/lib/staging-guard";
export async function POST(request: NextRequest) {
  if (
    blocksPreviewMutation(request.method, process.env, request.nextUrl.pathname)
  )
    return NextResponse.json({ error: "No disponible." }, { status: 503 });
  if (request.headers.get("origin") !== request.nextUrl.origin)
    return NextResponse.json(
      { error: "Origen no permitido." },
      { status: 403 },
    );
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId)
    return NextResponse.json({ error: "Inicia sesión." }, { status: 401 });
  const account = await prisma.user.findUnique({
    where: { id: userId },
    select: { verificationRequired: true, emailVerifiedAt: true },
  });
  if (
    !(await activeBusiness(userId)) ||
    !account ||
    (account.verificationRequired && !account.emailVerifiedAt)
  )
    return NextResponse.json({ error: "Verifica tu cuenta." }, { status: 403 });
  if (
    !(await persistentRateLimit("business-photo:" + userId, 75, 3600)).allowed
  )
    return NextResponse.json({ error: "Demasiadas subidas." }, { status: 429 });
  return signedImage(request, userId, "business");
}
